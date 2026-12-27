'use server'

import { headers } from 'next/headers'
import { after } from 'next/server'

import {
  ENQUIRY_TYPES,
  type EnquiryState,
  type EnquiryType,
  type ExtraField,
  MIN_FILL_MS,
} from '@/lib/enquiry-schema'
import { adminUrl, sendEmail, staffInbox } from '@/lib/email/send'
import { enquiryReceivedEmail, enquiryStaffEmail } from '@/lib/email/templates'
import { getPayloadClient } from '@/lib/payload'

const TOPIC_LABEL: Record<(typeof ENQUIRY_TYPES)[number], string> = {
  flight: 'Flight request',
  hotel: 'Hotel request',
  tour: 'Tour',
  vacation: 'Vacation package',
  transfer: 'Airport transfer',
  visa: 'Visa service',
  'visa-consultation': 'Visa consultation',
  support: 'Customer support',
  general: 'General enquiry',
}

// Simple in-memory rate limit: 5 *stored* enquiries per 10 minutes per IP.
// Failed validation attempts don't count, so people correcting typos are never locked out.
// TODO: move to Redis / edge rate limiting when running more than one server instance.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

function recentHits(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  hits.set(ip, recent)
  return recent
}
const rateLimited = (ip: string) => recentHits(ip).length >= MAX_PER_WINDOW
const recordHit = (ip: string) => recentHits(ip).push(Date.now())

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const str = (fd: FormData, key: string, max = 200) =>
  String(fd.get(key) ?? '')
    .trim()
    .slice(0, max)

function submittedValues(fd: FormData) {
  const values: Record<string, string> = {}
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string' && !k.startsWith('_') && !k.startsWith('$') && k !== 'company') {
      values[k] = v.slice(0, 3000)
    }
  }
  return values
}

export async function submitEnquiry(_prev: EnquiryState, fd: FormData): Promise<EnquiryState> {
  // Only bots fill the hidden honeypot: pretend success so they don't adapt.
  if (str(fd, 'company')) return { status: 'success', reference: 'ENQ-RECEIVED' }

  // Implausibly fast submissions get a visible, recoverable message — never a silent discard,
  // because a real person using autofill could trip this too.
  const startedAt = Number(fd.get('_t') ?? 0)
  if (!startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return {
      status: 'error',
      message: 'That was quick! Please check your details and press send again.',
      values: submittedValues(fd),
    }
  }

  const h = await headers()
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'local'
  if (rateLimited(ip)) {
    return {
      status: 'error',
      message:
        'You have sent several enquiries in a short time. Please try again in a few minutes.',
      values: submittedValues(fd),
    }
  }

  const type = str(fd, 'type') as EnquiryType
  if (!ENQUIRY_TYPES.includes(type)) return { status: 'error', message: 'Invalid enquiry type.' }

  const name = str(fd, 'name', 120)
  const email = str(fd, 'email', 200)
  const phone = str(fd, 'phone', 40)
  const message = str(fd, 'message', 3000)

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) fieldErrors.name = 'Please enter your name.'
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.'
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone))
    fieldErrors.phone = 'Please enter a valid phone number.'

  // Extra, form-specific fields are declared by the form itself.
  let extra: ExtraField[] = []
  try {
    extra = JSON.parse(str(fd, '_fields', 4000) || '[]')
  } catch {
    extra = []
  }
  const details: Record<string, string> = {}
  for (const f of extra.slice(0, 15)) {
    if (!/^[a-zA-Z][a-zA-Z0-9]{0,40}$/.test(f.name)) continue
    const value = str(fd, `x_${f.name}`, 300)
    if (f.required && !value) fieldErrors[`x_${f.name}`] = `${f.label} is required.`
    if (f.type === 'select' && value && f.options && !f.options.includes(value)) {
      fieldErrors[`x_${f.name}`] = `Please choose a valid ${f.label.toLowerCase()}.`
    }
    if (value) details[f.label] = value
  }

  if (Object.keys(fieldErrors).length) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields.',
      fieldErrors,
      values: submittedValues(fd),
    }
  }

  // Optional link to the tour / vacation the enquiry is about.
  const relatedCollection = str(fd, 'relatedCollection', 20)
  const relatedId = Number(str(fd, 'relatedId', 12))
  const relatedTour =
    (relatedCollection === 'tours' || relatedCollection === 'vacations') && relatedId > 0
      ? { relationTo: relatedCollection as 'tours' | 'vacations', value: relatedId }
      : undefined

  try {
    const payload = await getPayloadClient()
    const doc = await payload.create({
      collection: 'enquiries',
      data: {
        type,
        status: 'new',
        name,
        email,
        phone: phone || undefined,
        message: message || undefined,
        details: { ...details, page: str(fd, '_page', 300) },
        relatedTour,
      },
    })
    recordHit(ip)
    const reference = `ENQ-${String(doc.id).padStart(5, '0')}`
    const topic = TOPIC_LABEL[type]
    // Emails go out after the response, so the visitor isn't kept waiting.
    after(async () => {
      await sendEmail(payload, email, enquiryReceivedEmail({ name, reference, topic }))
      await sendEmail(
        payload,
        await staffInbox(payload),
        enquiryStaffEmail({
          reference,
          topic,
          name,
          email,
          phone,
          message,
          details,
          adminUrl: adminUrl('enquiries', doc.id),
        }),
      )
    })
    return { status: 'success', reference }
  } catch (err) {
    console.error('Enquiry submission failed', err)
    return {
      status: 'error',
      message:
        'Something went wrong sending your enquiry. Please try again or contact us directly.',
      values: submittedValues(fd),
    }
  }
}
