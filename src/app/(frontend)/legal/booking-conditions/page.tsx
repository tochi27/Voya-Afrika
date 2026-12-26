import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Booking Conditions' }

export default function Page() {
  return (
    <PageStub
      title="Booking Conditions"
      intro="Conditions that apply to bookings made through VoyaAfrika."
    />
  )
}
