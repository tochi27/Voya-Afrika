import { getCurrentCustomer } from '@/lib/auth'
import {
  getServiceReferral,
  isSearchService,
  readTripQuery,
  recordReferral,
  referralFromSearch,
} from '@/lib/referrals'

import { partnerRedirect } from '../../../redirect'

/**
 * "Continue to partner" for a flight or hotel search. The partner and its link come from the
 * CMS; the customer's search only fills placeholders in that link (URL-encoded).
 */
export async function GET(request: Request, { params }: { params: Promise<{ service: string }> }) {
  const { service } = await params
  if (!isSearchService(service)) return new Response('Not found', { status: 404 })
  const query = readTripQuery(service, Object.fromEntries(new URL(request.url).searchParams))
  const referral = await getServiceReferral(service, query)
  if (!referral) return Response.redirect(new URL(`/${service}`, request.url), 303)
  const customer = await getCurrentCustomer()
  await recordReferral(referralFromSearch(referral), customer?.id)
  return partnerRedirect(referral.url)
}
