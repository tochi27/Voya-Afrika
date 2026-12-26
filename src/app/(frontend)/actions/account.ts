'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthenticationError, LockedAuth, ValidationError } from 'payload'

import { clearSessionCookie, getCurrentCustomer, safeNext, setSessionCookie } from '@/lib/auth'
import { getPayloadClient } from '@/lib/payload'
import type { Booking } from '@/payload-types'

export type FormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
  values?: Record<string, string>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const str = (fd: FormData, key: string, max = 200) =>
  String(fd.get(key) ?? '')
    .trim()
    .slice(0, max)

/** Echo back safe (non-password) values so forms can be refilled after React resets them. */
function echo(fd: FormData) {
  const values: Record<string, string> = {}
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string' && !/password|token|^\$/i.test(k)) values[k] = v.slice(0, 300)
  }
  return values
}

function passwordProblem(pw: string) {
  if (pw.length < 8) return 'Use at least 8 characters.'
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number.'
  return null
}

async function clientIp() {
  const h = await headers()
  return (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'local'
}

// ---------------------------------------------------------------- Register / sign in / out

export async function registerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const firstName = str(fd, 'firstName', 80)
  const lastName = str(fd, 'lastName', 80)
  const email = str(fd, 'email').toLowerCase()
  const phone = str(fd, 'phone', 40)
  const password = String(fd.get('password') ?? '')
  const confirm = String(fd.get('confirmPassword') ?? '')

  const fieldErrors: Record<string, string> = {}
  if (!firstName) fieldErrors.firstName = 'Please enter your first name.'
  if (!lastName) fieldErrors.lastName = 'Please enter your last name.'
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.'
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone))
    fieldErrors.phone = 'Please enter a valid phone number.'
  const pwProblem = passwordProblem(password)
  if (pwProblem) fieldErrors.password = pwProblem
  else if (password !== confirm) fieldErrors.confirmPassword = 'Passwords do not match.'
  if (fd.get('terms') !== 'on') fieldErrors.terms = 'Please accept the terms to continue.'

  if (Object.keys(fieldErrors).length) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields.',
      fieldErrors,
      values: echo(fd),
    }
  }

  const payload = await getPayloadClient()
  try {
    await payload.create({
      collection: 'customers',
      overrideAccess: false, // respect field-level access (customers can't set staff-only fields)
      data: {
        firstName,
        lastName,
        email,
        password,
        phone: phone || undefined,
        marketingOptIn: fd.get('marketingOptIn') === 'on',
      },
    })
  } catch (err) {
    if (err instanceof ValidationError && JSON.stringify(err.data).includes('email')) {
      return {
        status: 'error',
        message: 'An account with this email already exists. Sign in or reset your password.',
        values: echo(fd),
      }
    }
    console.error('Registration failed', err)
    return {
      status: 'error',
      message: 'We could not create your account. Please try again.',
      values: echo(fd),
    }
  }

  const { token } = await payload.login({ collection: 'customers', data: { email, password } })
  if (token) await setSessionCookie(token)
  redirect(safeNext(str(fd, 'next', 300)))
}

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email').toLowerCase()
  const password = String(fd.get('password') ?? '')
  if (!EMAIL_RE.test(email) || !password) {
    return { status: 'error', message: 'Please enter your email and password.', values: echo(fd) }
  }

  const payload = await getPayloadClient()
  try {
    const { token } = await payload.login({ collection: 'customers', data: { email, password } })
    if (!token) throw new AuthenticationError()
    await setSessionCookie(token)
  } catch (err) {
    if (err instanceof LockedAuth) {
      return {
        status: 'error',
        message: 'Too many failed attempts. Please wait 10 minutes or reset your password.',
        values: echo(fd),
      }
    }
    if (!(err instanceof AuthenticationError)) console.error('Login failed', err)
    return { status: 'error', message: 'Incorrect email or password.', values: echo(fd) }
  }
  redirect(safeNext(str(fd, 'next', 300)))
}

export async function logoutAction() {
  await clearSessionCookie()
  redirect('/')
}

// ---------------------------------------------------------------- Password reset

export async function forgotPasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email').toLowerCase()
  if (!EMAIL_RE.test(email)) {
    return { status: 'error', message: 'Please enter a valid email address.', values: echo(fd) }
  }
  try {
    const payload = await getPayloadClient()
    await payload.forgotPassword({ collection: 'customers', data: { email } })
  } catch (err) {
    console.error('Forgot password failed', err)
  }
  // Same answer whether or not the account exists, so emails can't be probed.
  return {
    status: 'success',
    message: 'If an account exists for that email, we have sent a link to reset your password.',
  }
}

export async function resetPasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const token = str(fd, 'token', 200)
  const password = String(fd.get('password') ?? '')
  const confirm = String(fd.get('confirmPassword') ?? '')
  const problem = passwordProblem(password)
  if (problem) return { status: 'error', fieldErrors: { password: problem } }
  if (password !== confirm)
    return { status: 'error', fieldErrors: { confirmPassword: 'Passwords do not match.' } }

  try {
    const payload = await getPayloadClient()
    const result = await payload.resetPassword({
      collection: 'customers',
      data: { token, password },
      overrideAccess: true,
    })
    if (result.token) await setSessionCookie(result.token)
  } catch {
    return {
      status: 'error',
      message: 'This reset link is invalid or has expired. Please request a new one.',
    }
  }
  redirect('/account?reset=1')
}

// ---------------------------------------------------------------- Account settings

export async function updateProfileAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const customer = await getCurrentCustomer()
  if (!customer) return { status: 'error', message: 'Please sign in again.' }

  const firstName = str(fd, 'firstName', 80)
  const lastName = str(fd, 'lastName', 80)
  const phone = str(fd, 'phone', 40)
  const country = str(fd, 'country', 80)
  const fieldErrors: Record<string, string> = {}
  if (!firstName) fieldErrors.firstName = 'Please enter your first name.'
  if (!lastName) fieldErrors.lastName = 'Please enter your last name.'
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone))
    fieldErrors.phone = 'Please enter a valid phone number.'
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, values: echo(fd) }

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'customers',
    id: customer.id,
    overrideAccess: false,
    user: { ...customer, collection: 'customers' },
    data: {
      firstName,
      lastName,
      phone: phone || null,
      country: country || null,
      marketingOptIn: fd.get('marketingOptIn') === 'on',
    },
  })
  return { status: 'success', message: 'Your details have been saved.', values: echo(fd) }
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const customer = await getCurrentCustomer()
  if (!customer) return { status: 'error', message: 'Please sign in again.' }

  const current = String(fd.get('currentPassword') ?? '')
  const next = String(fd.get('password') ?? '')
  const confirm = String(fd.get('confirmPassword') ?? '')
  const problem = passwordProblem(next)
  if (problem) return { status: 'error', fieldErrors: { password: problem } }
  if (next !== confirm)
    return { status: 'error', fieldErrors: { confirmPassword: 'Passwords do not match.' } }

  const payload = await getPayloadClient()
  try {
    await payload.login({
      collection: 'customers',
      data: { email: customer.email, password: current },
    })
  } catch {
    return {
      status: 'error',
      fieldErrors: { currentPassword: 'Your current password is incorrect.' },
    }
  }
  await payload.update({
    collection: 'customers',
    id: customer.id,
    overrideAccess: false,
    user: { ...customer, collection: 'customers' },
    data: { password: next },
  })
  const { token } = await payload.login({
    collection: 'customers',
    data: { email: customer.email, password: next },
  })
  if (token) await setSessionCookie(token)
  return { status: 'success', message: 'Your password has been changed.' }
}

// ---------------------------------------------------------------- Header state + wishlist

export type WishlistKey = `${'destinations' | 'tours' | 'vacations'}:${number}`

export type AccountSummary = {
  customer: { firstName: string; lastName: string; email: string } | null
  wishlist: WishlistKey[]
}

/** Loaded in the browser after the page renders, so public pages stay cacheable. */
export async function getAccountSummary(): Promise<AccountSummary> {
  const customer = await getCurrentCustomer()
  if (!customer) return { customer: null, wishlist: [] }
  return {
    customer: { firstName: customer.firstName, lastName: customer.lastName, email: customer.email },
    wishlist: (customer.wishlist ?? []).map(
      (w) => `${w.relationTo}:${typeof w.value === 'object' ? w.value.id : w.value}` as WishlistKey,
    ),
  }
}

export async function toggleWishlistAction(
  relationTo: 'destinations' | 'tours' | 'vacations',
  id: number,
): Promise<{ ok: boolean; saved?: boolean; requiresLogin?: boolean }> {
  const customer = await getCurrentCustomer()
  if (!customer) return { ok: false, requiresLogin: true }
  if (!['destinations', 'tours', 'vacations'].includes(relationTo) || !Number.isInteger(id)) {
    return { ok: false }
  }

  const current = (customer.wishlist ?? []).map((w) => ({
    relationTo: w.relationTo,
    value: typeof w.value === 'object' ? w.value.id : w.value,
  }))
  const exists = current.some((w) => w.relationTo === relationTo && w.value === id)
  const next = exists
    ? current.filter((w) => !(w.relationTo === relationTo && w.value === id))
    : [...current, { relationTo, value: id }].slice(-100)

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'customers',
    id: customer.id,
    overrideAccess: false,
    user: { ...customer, collection: 'customers' },
    data: { wishlist: next },
  })
  return { ok: true, saved: !exists }
}

// ---------------------------------------------------------------- Trip Tracker (guest lookup)

export type TrackedTrip = Pick<
  Booking,
  'reference' | 'itemTitle' | 'status' | 'travelDate' | 'returnDate' | 'travellers' | 'itinerary'
>

export type TrackState =
  | { status: 'idle' }
  | { status: 'error'; message: string; values?: Record<string, string> }
  | { status: 'found'; trip: TrackedTrip }

// Failed lookups per IP (in-memory), to slow down guessing references.
const failedLookups = new Map<string, number[]>()

export async function trackTripAction(_prev: TrackState, fd: FormData): Promise<TrackState> {
  const ip = await clientIp()
  const now = Date.now()
  const recent = (failedLookups.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000)
  if (recent.length >= 10) {
    return { status: 'error', message: 'Too many attempts. Please try again in a few minutes.' }
  }

  const reference = str(fd, 'reference', 20).toUpperCase().replace(/\s/g, '')
  const email = str(fd, 'email').toLowerCase()
  const notFound = (): TrackState => {
    failedLookups.set(ip, [...recent, now])
    return {
      status: 'error',
      message:
        "We couldn't find a booking with that reference and email. Please check and try again.",
      values: echo(fd),
    }
  }
  if (!/^VA-[A-Z0-9]{6}$/.test(reference) || !EMAIL_RE.test(email)) return notFound()

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'bookings',
    where: { reference: { equals: reference } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const booking = docs[0]
  if (!booking) return notFound()
  // Guests match on the booking's contact email; account holders on either address.
  const owner = typeof booking.customer === 'object' ? booking.customer : null
  const allowed = [booking.contact?.email, owner?.email]
    .filter((e): e is string => Boolean(e))
    .map((e) => e.toLowerCase())
  if (!allowed.includes(email)) return notFound()

  // Return only what a traveller needs — never passport or payment internals.
  return {
    status: 'found',
    trip: {
      reference: booking.reference,
      itemTitle: booking.itemTitle,
      status: booking.status,
      travelDate: booking.travelDate,
      returnDate: booking.returnDate,
      travellers: booking.travellers,
      itinerary: booking.itinerary,
    },
  }
}
