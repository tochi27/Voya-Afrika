import type { Metadata } from 'next'

import { PackageListing } from '@/components/travel/PackageListing'
import { param } from '@/lib/listings'

export const metadata: Metadata = {
  title: 'Tours',
  description: 'Safaris, cultural experiences and adventures across Africa and beyond.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ToursPage({ searchParams }: Props) {
  const sp = await searchParams
  return (
    <PackageListing
      kind="tours"
      title="Tours"
      intro="Safaris, cultural experiences and adventures, curated by VoyaAfrika."
      params={{
        destination: param(sp.destination),
        type: param(sp.type) ?? param(sp.category),
        duration: param(sp.duration),
        sort: param(sp.sort),
        page: param(sp.page),
      }}
    />
  )
}
