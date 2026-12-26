import { finalizePayment } from '@/lib/checkout'
import { FlutterwaveError, isValidWebhookSignature, verifyTransaction } from '@/lib/flutterwave'
import { getPayloadClient } from '@/lib/payload'

/**
 * Flutterwave webhook. Set this URL and a secret hash in the Flutterwave dashboard
 * (Settings > Webhooks), and the same hash as FLUTTERWAVE_WEBHOOK_HASH.
 *
 * The body is only used to find the transaction id: the payment itself is re-fetched from the
 * Flutterwave API before anything changes, so a forged request can't mark a booking as paid.
 */
export async function POST(request: Request) {
  if (!isValidWebhookSignature(request.headers.get('verif-hash'))) {
    return new Response('Invalid signature', { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    event?: string
    data?: { id?: number | string; tx_ref?: string }
  } | null
  const id = body?.data?.id
  if (
    body?.event !== 'charge.completed' ||
    !id ||
    !String(body.data?.tx_ref ?? '').startsWith('VAPAY-')
  ) {
    // Not a checkout payment of ours: acknowledge so Flutterwave doesn't keep retrying.
    return Response.json({ received: true, ignored: true })
  }

  try {
    const result = await finalizePayment(await verifyTransaction(id))
    return Response.json({ received: true, outcome: result.outcome })
  } catch (err) {
    const payload = await getPayloadClient()
    if (err instanceof FlutterwaveError && err.status && err.status < 500) {
      // Flutterwave doesn't know this transaction: nothing to retry.
      payload.logger.warn({ err }, 'Flutterwave webhook for an unverifiable transaction')
      return Response.json({ received: true, ignored: true })
    }
    payload.logger.error({ err }, 'Flutterwave webhook processing failed')
    // A 5xx makes Flutterwave retry later.
    return new Response('Processing failed', { status: 500 })
  }
}
