import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Travel Blog' }

export default function Page() {
  return <PageStub title="Travel Blog" intro="Destination guides, travel tips and stories." />
}
