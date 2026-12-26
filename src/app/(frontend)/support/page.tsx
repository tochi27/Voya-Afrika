import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Support' }

export default function Page() {
  return (
    <PageStub
      title="Support"
      intro="We are here to help before, during and after your trip."
      planned={['Help centre and FAQs', 'Contact options', 'Manage a booking']}
    />
  )
}
