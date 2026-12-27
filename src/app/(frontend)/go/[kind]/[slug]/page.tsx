import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PartnerNotice } from '@/components/travel/PartnerNotice'
import { getReferralTarget } from '@/lib/referrals'

export const metadata: Metadata = {
  title: 'You are leaving VoyaAfrika',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ kind: string; slug: string }> }

/** Partner notice for a tour or package in partner-referral mode. */
export default async function OfferingNoticePage({ params }: Props) {
  const { kind, slug } = await params
  const target = await getReferralTarget(kind, slug)
  if (!target) notFound()
  const back = `/${kind}/${slug}`
  return (
    <PartnerNotice
      partner={target.partner}
      url={target.url}
      subject={target.item.title}
      continueHref={`/go/${kind}/${slug}/continue`}
      back={{ href: back, label: `Back to ${target.item.title}` }}
      alternative={{ href: `${back}#enquire`, label: 'Ask our team instead' }}
    />
  )
}
