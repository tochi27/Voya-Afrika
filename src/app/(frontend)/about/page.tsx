import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'About Us' }

export default function Page() {
  return (
    <PageStub
      title="About Us"
      intro="VoyaAfrika brings travel services together in one connected platform with strong African roots."
    />
  )
}
