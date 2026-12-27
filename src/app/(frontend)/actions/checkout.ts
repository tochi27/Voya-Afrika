'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { getCurrentCustomer } from '@/lib/auth'
import {
  findBookingByTxRef,
  getBookablePackage,
  getDepartures,
  isPackageKind,
  earliestTravelDay,
  LEAD_DAYS,
  MAX_TRAVELLERS,
  newTxRef,
} from '@/lib/checkout'
import { createPaymentLink, FlutterwaveError, isFlutterwaveConfigured } from '@/lib/flutterwave'
import { addDays } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

export type CheckoutState = {
  status: 'idle' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
  values?: Record<string, string>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const str = (fd: FormData, key: string, max = 200) =>
  String(fd.get(key) ?? '')
    .trim()
    .slice(0, max)

const echo = (fd: FormData) => {
  const values: Record<string, string> = {}
  for (const [k, v] of fd.entries())
    if (typeof v === 'string' && !k.startsWith('$')) values[k] = v.slice(0, 500)
  return values
}

// Booking attempts per IP (in-memory), to stop someone filling the admin with unpaid bookings.
const attempts = new Map<string, number[]>()
async function rateLimited() {
  const h = await headers()
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'local'
  const now = Date.now()
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 30 * 60 * 1000)
  if (recent.length >= 10) return true
  attempts.set(ip, [...recent, now])
  return false
}

const confirmationUrl = () =>
  `${(process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')}/booking/confirmation`

/**
 * Creates an unpaid booking and sends the customer to Flutterwave's hosted payment page.
 * The price is ALWAYS recalculated here from the CMS; nothing price-related comes from the form.
 */
export async function startCheckout(_prev: CheckoutState, fd: FormData): Promise<CheckoutState> {
  const kind = str(fd, 'kind', 20)
  const slug = str(fd, 'slug', 120)
  if (!isPackageKind(kind))
    return { status: 'error', message: 'This trip cannot be booked online.' }

  const pkg = await getBookablePackage(kind, slug)
  if (!pkg) return { status: 'error', message: 'This trip is no longer available to book online.' }

  if (!isFlutterwaveConfigured()) {
    return {
      status: 'error',
      message:
        'Online payment is not set up yet. Please send us an enquiry and our team will help you book.',
      values: echo(fd),
    }
  }

  const fieldErrors: Record<string, string> = {}
  const travellers = Number(str(fd, 'travellers', 3))
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > MAX_TRAVELLERS) {
    fieldErrors.travellers = `Choose between 1 and ${MAX_TRAVELLERS} travellers.`
  }

  // Travel date: one of the fixed departures, or any date after the notice period.
  const departures = await getDepartures(kind, pkg)
  let travelDate = ''
  if (departures.length) {
    const chosen = departures.find((d) => d.date === str(fd, 'departure', 40))
    if (!chosen) fieldErrors.departure = 'Please choose a departure date.'
    else if (chosen.seatsLeft !== null && chosen.seatsLeft < (travellers || 1)) {
      fieldErrors.departure =
        chosen.seatsLeft === 0
          ? 'This departure is sold out. Please choose another date.'
          : `Only ${chosen.seatsLeft} ${chosen.seatsLeft === 1 ? 'seat is' : 'seats are'} left on this date.`
    } else travelDate = chosen.date
  } else {
    const day = str(fd, 'date', 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) fieldErrors.date = 'Please choose your travel date.'
    else if (day < earliestTravelDay())
      fieldErrors.date = `Please choose a date at least ${LEAD_DAYS} days from today.`
    else travelDate = `${day}T12:00:00.000Z`
  }

  const name = str(fd, 'name', 120)
  const email = str(fd, 'email').toLowerCase()
  const phone = str(fd, 'phone', 40)
  if (name.length < 2) fieldErrors.name = 'Please enter the lead traveller’s full name.'
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.'
  if (!/^[+\d\s()-]{7,20}$/.test(phone))
    fieldErrors.phone = 'Please enter a phone number with country code.'

  const names: string[] = []
  for (let i = 0; i < Math.min(travellers || 0, MAX_TRAVELLERS); i++) {
    const n = i === 0 ? name : str(fd, `traveller_${i}`, 120)
    if (n.length < 2 && i > 0)
      fieldErrors[`traveller_${i}`] = 'Please enter this traveller’s full name.'
    names.push(n)
  }
  if (fd.get('terms') !== 'on')
    fieldErrors.terms = 'Please accept the booking conditions to continue.'

  if (Object.keys(fieldErrors).length) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields.',
      fieldErrors,
      values: echo(fd),
    }
  }
  if (await rateLimited()) {
    return {
      status: 'error',
      message: 'Too many booking attempts. Please try again later.',
      values: echo(fd),
    }
  }

  const payload = await getPayloadClient()
  const customer = await getCurrentCustomer()
  const amount = Math.round(pkg.priceFrom! * travellers * 100) / 100
  const txRef = newTxRef()

  const booking = await payload.create({
    collection: 'bookings',
    overrideAccess: true,
    data: {
      status: 'pending',
      paymentStatus: 'unpaid',
      pathway: 'direct',
      supplier: typeof pkg.partner === 'object' && pkg.partner ? pkg.partner.id : undefined,
      supplierStatus: 'not-sent',
      customer: customer?.id,
      contact: { name, email, phone },
      itemType: kind === 'tours' ? 'tour' : 'vacation',
      item: { relationTo: kind, value: pkg.id },
      itemTitle: pkg.title,
      travelDate,
      returnDate: pkg.durationDays > 1 ? addDays(travelDate, pkg.durationDays - 1) : travelDate,
      travellers,
      travellerDetails: names.map((fullName) => ({ fullName })),
      amount,
      currency: pkg.currency ?? 'NGN',
      customerNotes: str(fd, 'notes', 2000) || undefined,
      payment: { provider: 'flutterwave', txRef },
    },
  })

  let link: string
  try {
    link = await createPaymentLink({
      txRef,
      amount,
      currency: booking.currency,
      redirectUrl: confirmationUrl(),
      customer: { email, name, phone },
      title: 'VoyaAfrika',
      description: `${pkg.title} · ${travellers} ${travellers === 1 ? 'traveller' : 'travellers'} · ${booking.reference}`,
      meta: { bookingReference: booking.reference ?? '' },
    })
  } catch (err) {
    payload.logger.error({ err }, 'Could not start Flutterwave checkout')
    // No payment page means no booking: remove it so staff don't chase an abandoned record.
    await payload.delete({ collection: 'bookings', id: booking.id, overrideAccess: true })
    return {
      status: 'error',
      message:
        err instanceof FlutterwaveError
          ? 'We could not connect to our payment provider. Please try again in a moment.'
          : 'Something went wrong starting your payment. Please try again.',
      values: echo(fd),
    }
  }
  redirect(link)
}

/** "Try again" after a cancelled or failed payment: a fresh payment link for the same booking. */
export async function retryPayment(fd: FormData) {
  const booking = await findBookingByTxRef(str(fd, 'txRef', 40))
  if (!booking || booking.paymentStatus === 'paid' || booking.status === 'cancelled') redirect('/')
  if (await rateLimited())
    redirect(`/booking/confirmation?tx_ref=${booking.payment?.txRef}&status=retry-limit`)

  const payload = await getPayloadClient()
  const txRef = newTxRef()
  await payload.update({
    collection: 'bookings',
    id: booking.id,
    overrideAccess: true,
    data: {
      paymentStatus: 'unpaid',
      payment: {
        ...booking.payment,
        txRef,
        // Keep old references: a payment completed on an earlier link must still find this booking.
        previousTxRefs: [booking.payment?.previousTxRefs, booking.payment?.txRef]
          .filter(Boolean)
          .join(' '),
      },
    },
  })
  let link: string
  try {
    link = await createPaymentLink({
      txRef,
      amount: booking.amount,
      currency: booking.currency,
      redirectUrl: confirmationUrl(),
      customer: {
        email: booking.contact?.email ?? '',
        name: booking.contact?.name ?? '',
        phone: booking.contact?.phone ?? undefined,
      },
      title: 'VoyaAfrika',
      description: `${booking.itemTitle} · ${booking.reference}`,
      meta: { bookingReference: booking.reference ?? '' },
    })
  } catch (err) {
    payload.logger.error({ err }, 'Could not restart Flutterwave checkout')
    redirect(`/booking/confirmation?tx_ref=${txRef}&status=provider-error`)
  }
  redirect(link)
}
