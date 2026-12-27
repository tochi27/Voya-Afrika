import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PartnerNotice } from '@/components/travel/PartnerNotice'
import {
  describeTrip,
  getServiceReferral,
  isSearchService,
  readTripQuery,
  tripQueryString,
} from '@/lib/referrals'

export const metadata: Metadata = {
  title: 'You are leaving VoyaAfrika',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ service: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** Partner notice for a flight or hotel search. */
export default async function SearchNoticePage({ params, searchParams }: Props) {
  const { service } = await params
  if (!isSearchService(service)) notFound()
  const query = readTripQuery(service, await searchParams)
  const referral = await getServiceReferral(service, query)
  // No approved partner yet: send people to the request form instead.
  if (!referral) notFound()
  const qs = tripQueryString(query)
  const label = service === 'flights' ? 'flights' : 'hotels'
  return (
    <PartnerNotice
      partner={referral.partner}
      url={referral.url}
      subject={`your ${label} search (${describeTrip(query)})`}
      continueHref={`/go/partner/${service}/continue${qs ? `?${qs}` : ''}`}
      back={{ href: `/${service}`, label: `Back to ${label}` }}
      alternative={{ href: `/${service}#request`, label: 'Ask our team instead' }}
    />
  )
}
