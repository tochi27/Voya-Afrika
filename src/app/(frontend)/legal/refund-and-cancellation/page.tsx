import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Refund and Cancellation Policy' }

export default function Page() {
  return (
    <PageStub
      title="Refund and Cancellation Policy"
      intro="How refunds and cancellations are handled."
    />
  )
}
