import type { Payload } from 'payload'

import type { Email } from './templates'

/**
 * Sends an email without ever failing the caller: email problems are logged, not thrown.
 * Replies go to EMAIL_REPLY_TO (the support@ mailbox), since the sending address isn't read.
 */
export async function sendEmail(payload: Payload, to: string | null | undefined, email: Email) {
  if (!to) return false
  try {
    await payload.sendEmail({
      to,
      replyTo: process.env.EMAIL_REPLY_TO || undefined,
      subject: email.subject,
      html: email.html,
      text: email.text,
    })
    return true
  } catch (err) {
    payload.logger.error({ err, to, subject: email.subject }, 'Email failed to send')
    return false
  }
}

/** Where staff notifications go: STAFF_NOTIFY_EMAIL, else the contact email in Site settings. */
export async function staffInbox(payload: Payload) {
  if (process.env.STAFF_NOTIFY_EMAIL) return process.env.STAFF_NOTIFY_EMAIL
  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    return settings.contact?.email || null
  } catch {
    return null
  }
}

export const adminUrl = (collection: string, id: number | string) =>
  `${(process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')}/admin/collections/${collection}/${id}`
