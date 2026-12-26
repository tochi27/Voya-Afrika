import type { Metadata } from 'next'

import { PackageListing } from '@/components/travel/PackageListing'
import { param } from '@/lib/listings'

export const metadata: Metadata = {
  title: 'Vacations',
  description:
    'Honeymoon, family, luxury, beach, adventure, weekend and international holiday packages.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function VacationsPage({ searchParams }: Props) {
  const sp = await searchParams
  return (
    <PackageListing
      kind="vacations"
      title="Vacations"
      intro="Holiday packages for every kind of traveller — each with a full itinerary, inclusions and clear pricing."
      params={{
        destination: param(sp.destination),
        type: param(sp.type),
        duration: param(sp.duration),
        sort: param(sp.sort),
        page: param(sp.page),
      }}
    />
  )
}
