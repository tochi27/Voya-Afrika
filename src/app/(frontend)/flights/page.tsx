import type { Metadata } from 'next'

import { ServicePage } from '@/components/travel/ServicePage'

export const metadata: Metadata = {
  title: 'Flights',
  description:
    'Flights through approved booking partners, or send a request to the VoyaAfrika team.',
}

// Picks up a newly activated partner within a minute.
export const revalidate = 60

export default function Page() {
  return <ServicePage service="flights" />
}
