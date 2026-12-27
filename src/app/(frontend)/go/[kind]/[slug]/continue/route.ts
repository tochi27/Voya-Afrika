import { getCurrentCustomer } from '@/lib/auth'
import { getReferralTarget, recordReferral, referralFromOffering } from '@/lib/referrals'

import { partnerRedirect } from '../../../redirect'

/**
 * "Continue to partner" from the notice page: records the referral, then sends the customer on.
 * The destination always comes from the CMS, never from the request, so this can't be used to
 * redirect people to arbitrary sites.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ kind: string; slug: string }> },
) {
  const { kind, slug } = await params
  const target = await getReferralTarget(kind, slug)
  if (!target) return Response.redirect(new URL(`/${kind}/${slug}`, request.url), 303)
  const customer = await getCurrentCustomer()
  await recordReferral(referralFromOffering(target), customer?.id)
  return partnerRedirect(target.url)
}
