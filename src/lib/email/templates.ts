/**
 * Branded transactional emails. Plain inline-styled HTML so they render in every mail client.
 * Every value that comes from a visitor or the database goes through esc().
 */

const BRAND = {
  green: '#0f6b45',
  greenDark: '#0b3d2c',
  orange: '#f29b38',
  charcoal: '#2b2f33',
  soft: '#5f666d',
  sand: '#f7f4ee',
  line: '#e7e2d8',
}

export const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const siteUrl = () => (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
export const absoluteUrl = (path: string) => `${siteUrl()}${path}`

export type Email = { subject: string; html: string; text: string }

type Row = [label: string, value: string | number | null | undefined]

function layout({
  preheader,
  heading,
  intro,
  rows,
  button,
  outro,
}: {
  preheader: string
  heading: string
  intro: string
  rows?: Row[]
  button?: { label: string; href: string }
  outro?: string
}) {
  const table = rows?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border:1px solid ${BRAND.line};border-radius:12px;border-collapse:separate">
${rows
  .filter(([, v]) => v !== null && v !== undefined && v !== '')
  .map(
    ([k, v], i) =>
      `<tr><td style="padding:12px 16px;color:${BRAND.soft};font-size:14px;${i ? `border-top:1px solid ${BRAND.line};` : ''}width:40%">${esc(k)}</td><td style="padding:12px 16px;color:${BRAND.charcoal};font-size:14px;font-weight:600;${i ? `border-top:1px solid ${BRAND.line};` : ''}">${esc(v)}</td></tr>`,
  )
  .join('\n')}
</table>`
    : ''
  const cta = button
    ? `<p style="margin:28px 0"><a href="${esc(button.href)}" style="display:inline-block;background:${BRAND.orange};color:#ffffff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:999px;font-size:15px">${esc(button.label)}</a></p>`
    : ''
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.sand};font-family:Arial,Helvetica,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.sand};padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:${BRAND.greenDark};padding:24px 32px">
<span style="font-size:22px;font-weight:800;letter-spacing:.5px;color:#ffffff">VOYA</span><span style="font-size:22px;font-weight:800;letter-spacing:.5px;color:${BRAND.orange}">AFRIKA</span>
<div style="color:#cfe3d9;font-size:12px;margin-top:4px">Explore Africa | Discover the World.</div>
</td></tr>
<tr><td style="padding:32px;color:${BRAND.charcoal};font-size:15px;line-height:1.6">
<h1 style="margin:0 0 12px;font-size:22px;color:${BRAND.charcoal}">${esc(heading)}</h1>
${intro}
${table}
${cta}
${outro ?? ''}
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid ${BRAND.line};color:${BRAND.soft};font-size:12px">
VOYAAFRIKA TRAVEL SOLUTIONS · <a href="${esc(siteUrl())}" style="color:${BRAND.green}">${esc(siteUrl().replace(/^https?:\/\//, ''))}</a>
</td></tr>
</table></td></tr></table></body></html>`
}

const p = (s: string) => `<p style="margin:0 0 12px">${s}</p>`
const textRows = (rows: Row[]) =>
  rows
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')

// ---------------------------------------------------------------- Accounts

export function passwordResetEmail(token: string): Email {
  const url = absoluteUrl(`/reset-password?token=${encodeURIComponent(token)}`)
  return {
    subject: 'Reset your VoyaAfrika password',
    html: layout({
      preheader: 'Choose a new password. The link is valid for one hour.',
      heading: 'Reset your password',
      intro: p(
        'We received a request to reset your VoyaAfrika password. This link is valid for one hour.',
      ),
      button: { label: 'Choose a new password', href: url },
      outro: p(
        `<span style="color:${BRAND.soft};font-size:13px">If you didn't ask for this, you can ignore this email. Your password won't change.</span>`,
      ),
    }),
    text: `Reset your VoyaAfrika password (valid for one hour):\n${url}\n\nIf you didn't ask for this, you can ignore this email.`,
  }
}

export function welcomeEmail(firstName: string): Email {
  const url = absoluteUrl('/account')
  return {
    subject: 'Welcome to VoyaAfrika',
    html: layout({
      preheader: 'Your account is ready.',
      heading: `Welcome, ${esc(firstName)}!`,
      intro:
        p(
          'Your VoyaAfrika account is ready. Your bookings, travel documents and wishlist will all live in one place.',
        ) +
        p(
          'Whenever you are ready, explore our tours and vacation packages across Africa and the world.',
        ),
      button: { label: 'Go to my account', href: url },
    }),
    text: `Welcome to VoyaAfrika, ${firstName}! Your account is ready: ${url}`,
  }
}

// ---------------------------------------------------------------- Enquiries

export function enquiryReceivedEmail(e: { name: string; reference: string; topic: string }): Email {
  return {
    subject: `We've received your enquiry (${e.reference})`,
    html: layout({
      preheader: 'Our travel team will get back to you shortly.',
      heading: `Thank you, ${esc(e.name.split(' ')[0])}`,
      intro: p(
        "We've received your enquiry and a member of our travel team will get back to you, usually within one working day.",
      ),
      rows: [
        ['Reference', e.reference],
        ['Topic', e.topic],
      ],
      outro: p(
        `<span style="color:${BRAND.soft};font-size:13px">Need to add something? Just reply to this email and quote your reference.</span>`,
      ),
    }),
    text: `Thank you, we've received your enquiry.\nReference: ${e.reference}\nTopic: ${e.topic}\nWe usually reply within one working day.`,
  }
}

export function enquiryStaffEmail(e: {
  reference: string
  topic: string
  name: string
  email: string
  phone?: string | null
  message?: string | null
  details?: Record<string, string>
  adminUrl: string
}): Email {
  const rows: Row[] = [
    ['Reference', e.reference],
    ['Topic', e.topic],
    ['Name', e.name],
    ['Email', e.email],
    ['Phone', e.phone],
    ...Object.entries(e.details ?? {}).map(([k, v]) => [k, v] as Row),
  ]
  return {
    subject: `New enquiry ${e.reference}: ${e.topic} from ${e.name}`,
    html: layout({
      preheader: `${e.topic} enquiry from ${e.name}`,
      heading: 'New website enquiry',
      intro: e.message ? p(`<em>"${esc(e.message).replace(/\n/g, '<br>')}"</em>`) : '',
      rows,
      button: { label: 'Open in admin', href: e.adminUrl },
    }),
    text: `New enquiry\n${textRows(rows)}\n\n${e.message ?? ''}\n\n${e.adminUrl}`,
  }
}

// ---------------------------------------------------------------- Bookings

export type BookingEmailData = {
  reference: string
  firstName: string
  itemTitle: string
  dates: string
  travellers?: number | null
  total: string
}

export function paymentReceiptEmail(
  b: BookingEmailData & { paidAt: string; transactionId: string },
): Email {
  const rows: Row[] = [
    ['Booking reference', b.reference],
    ['Trip', b.itemTitle],
    ['Dates', b.dates],
    ['Travellers', b.travellers],
    ['Amount paid', b.total],
    ['Paid on', b.paidAt],
    ['Transaction ID', b.transactionId],
  ]
  const url = absoluteUrl('/trip-tracker')
  return {
    subject: `Payment received for ${b.itemTitle} (${b.reference})`,
    html: layout({
      preheader: 'Thank you, your payment was successful.',
      heading: `Thank you, ${esc(b.firstName)}. Your payment was successful`,
      intro:
        p(
          'Our team is now confirming your arrangements and will email you as soon as your booking is confirmed, usually within one working day.',
        ) + p('Please keep this email as your receipt.'),
      rows,
      button: { label: 'Track my trip', href: url },
      outro: p(
        `<span style="color:${BRAND.soft};font-size:13px">Use your booking reference and this email address in the Trip Tracker at any time.</span>`,
      ),
    }),
    text: `Payment received, thank you!\n${textRows(rows)}\n\nTrack your trip: ${url}`,
  }
}

export function bookingConfirmedEmail(b: BookingEmailData): Email {
  const rows: Row[] = [
    ['Booking reference', b.reference],
    ['Trip', b.itemTitle],
    ['Dates', b.dates],
    ['Travellers', b.travellers],
  ]
  const url = absoluteUrl('/trip-tracker')
  return {
    subject: `Your booking is confirmed: ${b.itemTitle} (${b.reference})`,
    html: layout({
      preheader: 'Everything is set for your trip.',
      heading: `You're all set, ${esc(b.firstName)}!`,
      intro: p(
        'Great news: your booking is confirmed. We will send your vouchers and final itinerary before you travel.',
      ),
      rows,
      button: { label: 'View my trip', href: url },
    }),
    text: `Your booking is confirmed!\n${textRows(rows)}\n\nView your trip: ${url}`,
  }
}

export function staffBookingPaidEmail(
  b: BookingEmailData & { contact: string; adminUrl: string },
): Email {
  const rows: Row[] = [
    ['Reference', b.reference],
    ['Trip', b.itemTitle],
    ['Dates', b.dates],
    ['Travellers', b.travellers],
    ['Paid', b.total],
    ['Customer', b.contact],
  ]
  return {
    subject: `Paid booking ${b.reference}: ${b.itemTitle}`,
    html: layout({
      preheader: `New paid booking from ${b.contact}`,
      heading: 'New paid booking',
      intro: p(
        'A customer has paid online. Please confirm availability and set the booking to <strong>Confirmed</strong> in the admin; the customer is emailed automatically.',
      ),
      rows,
      button: { label: 'Open booking', href: b.adminUrl },
    }),
    text: `New paid booking\n${textRows(rows)}\n\n${b.adminUrl}`,
  }
}

export function staffPaymentProblemEmail(x: {
  reference: string
  problem: string
  adminUrl: string
}): Email {
  return {
    subject: `Payment needs checking: ${x.reference}`,
    html: layout({
      preheader: x.problem,
      heading: 'A payment needs checking',
      intro:
        p(esc(x.problem)) +
        p(
          'The booking has not been marked as paid. Please check the transaction in the Flutterwave dashboard.',
        ),
      button: { label: 'Open booking', href: x.adminUrl },
    }),
    text: `A payment needs checking for ${x.reference}: ${x.problem}\n${x.adminUrl}`,
  }
}
