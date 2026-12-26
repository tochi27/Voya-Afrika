import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { PackageDetail } from '@/components/travel/PackageDetail'
import { getPayloadClient } from '@/lib/payload'

export const revalidate = 60

const getTour = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'tours',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tour = await getTour((await params).slug)
  return tour ? { title: tour.title, description: tour.summary } : {}
}

export default async function TourPage({ params }: Props) {
  const tour = await getTour((await params).slug)
  if (!tour) notFound()
  return <PackageDetail item={tour} />
}
