import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Hotels' }

export default function Page() {
  return (
    <PageStub
      title="Hotels"
      intro="Find the right place to stay, from safari lodges to city hotels."
      planned={[
        'Destination, dates, guests and rooms',
        'Photos, amenities and ratings',
        'Availability and pricing via partners',
      ]}
    />
  )
}
