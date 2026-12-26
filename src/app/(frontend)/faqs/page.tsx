import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'FAQs' }

export default function Page() {
  return (
    <PageStub title="FAQs" intro="Answers to common questions about booking with VoyaAfrika." />
  )
}
