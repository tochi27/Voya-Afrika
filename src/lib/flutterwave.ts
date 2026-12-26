import 'server-only'

import { timingSafeEqual } from 'node:crypto'

/**
 * Flutterwave Standard checkout (API v3, secret-key auth).
 * Docs: https://developer.flutterwave.com/docs (switch the version toggle to v3).
 *
 * Flow: create a hosted payment link -> customer pays on Flutterwave -> Flutterwave redirects
 * back to /booking/confirmation and also calls our webhook -> we ALWAYS re-verify the
 * transaction with the API before trusting it.
 */

const API = () =>
  (process.env.FLUTTERWAVE_API_BASE || 'https://api.flutterwave.com/v3').replace(/\/$/, '')

export const isFlutterwaveConfigured = () => Boolean(process.env.FLUTTERWAVE_SECRET_KEY)

export const isTestMode = () => (process.env.FLUTTERWAVE_SECRET_KEY ?? '').includes('_TEST')

export class FlutterwaveError extends Error {
  constructor(
    message: string,
    /** HTTP status from Flutterwave; 4xx means the request itself was rejected (e.g. unknown transaction). */
    readonly status?: number,
  ) {
    super(message)
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const key = process.env.FLUTTERWAVE_SECRET_KEY
  if (!key) throw new FlutterwaveError('FLUTTERWAVE_SECRET_KEY is not set')
  const res = await fetch(`${API()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  })
  const body = (await res.json().catch(() => null)) as { status?: string; message?: string } | null
  if (!res.ok || body?.status !== 'success') {
    throw new FlutterwaveError(
      `Flutterwave ${path} failed (${res.status}): ${body?.message ?? 'no message'}`,
      res.status,
    )
  }
  return body as T
}

export type PaymentLinkInput = {
  txRef: string
  amount: number
  currency: 'NGN' | 'USD'
  redirectUrl: string
  customer: { email: string; name: string; phone?: string }
  title: string
  description: string
  meta?: Record<string, string | number>
}

export async function createPaymentLink(input: PaymentLinkInput): Promise<string> {
  const logo = process.env.NEXT_PUBLIC_SERVER_URL?.startsWith('https://')
    ? `${process.env.NEXT_PUBLIC_SERVER_URL}/brand/voyaafrika-mark.svg`
    : undefined
  const res = await call<{ data: { link: string } }>('/payments', {
    method: 'POST',
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: input.amount,
      currency: input.currency,
      redirect_url: input.redirectUrl,
      customer: {
        email: input.customer.email,
        name: input.customer.name,
        phonenumber: input.customer.phone || undefined,
      },
      customizations: { title: input.title, description: input.description, logo },
      meta: input.meta,
    }),
  })
  if (!res.data?.link) throw new FlutterwaveError('Flutterwave returned no payment link')
  return res.data.link
}

export type VerifiedTransaction = {
  id: number
  tx_ref: string
  status: 'successful' | 'failed' | 'pending' | string
  amount: number
  charged_amount?: number
  currency: string
  customer?: { email?: string }
}

/** Fetches the transaction from Flutterwave itself: never trust redirect or webhook data alone. */
export async function verifyTransaction(transactionId: string | number) {
  if (!/^\d{1,20}$/.test(String(transactionId)))
    throw new FlutterwaveError('Invalid transaction id')
  const res = await call<{ data: VerifiedTransaction }>(`/transactions/${transactionId}/verify`)
  return res.data
}

export async function verifyByReference(txRef: string) {
  const res = await call<{ data: VerifiedTransaction }>(
    `/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`,
  )
  return res.data
}

/** Webhooks carry the secret hash you set in the Flutterwave dashboard in the `verif-hash` header. */
export function isValidWebhookSignature(header: string | null) {
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH
  if (!expected || !header) return false
  const a = Buffer.from(header)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
