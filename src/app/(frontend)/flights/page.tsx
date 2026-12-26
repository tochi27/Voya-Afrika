import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Flights' }

export default function Page() {
  return (
    <PageStub
      title="Flights"
      intro="Search and compare flights across Africa and around the world."
      planned={[
        'One-way, return and multi-city search',
        'Results with airline, price and filters',
        'Partner referral now, direct booking later',
      ]}
    />
  )
}
