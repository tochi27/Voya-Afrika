import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { resendAdapter } from '@payloadcms/email-resend'
import type { EmailAdapter } from 'payload'

/**
 * Picks the email transport from the environment:
 * - RESEND_API_KEY set  -> Resend (production)
 * - SMTP_HOST set       -> any SMTP server; in development this is Mailpit (docker compose)
 * - neither             -> Payload prints emails to the server console
 */
export function emailAdapter(): EmailAdapter | Promise<EmailAdapter> | undefined {
  const defaultFromAddress = process.env.EMAIL_FROM || 'bookings@voyaafrikatravels.com'
  const defaultFromName = process.env.EMAIL_FROM_NAME || 'VoyaAfrika'

  if (process.env.RESEND_API_KEY) {
    return resendAdapter({
      apiKey: process.env.RESEND_API_KEY,
      defaultFromAddress,
      defaultFromName,
    })
  }
  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT || 587)
    return nodemailerAdapter({
      defaultFromAddress,
      defaultFromName,
      // Mailpit accepts anything; skip the connection check so a stopped container doesn't block startup.
      skipVerify: true,
      transportOptions: {
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      },
    })
  }
  return undefined
}
