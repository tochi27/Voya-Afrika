import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { PackageDetail } from '@/components/travel/PackageDetail'
import { getPayloadClient } from '@/lib/payload'

export const revalidate = 60

const getVacation = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'vacations',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pkg = await getVacation((await params).slug)
  return pkg ? { title: pkg.title, description: pkg.summary } : {}
}

export default async function VacationPage({ params }: Props) {
  const pkg = await getVacation((await params).slug)
  if (!pkg) notFound()
  return <PackageDetail item={pkg} />
}
