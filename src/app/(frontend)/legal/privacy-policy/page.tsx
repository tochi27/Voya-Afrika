import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Privacy Policy' }

export default function Page() {
  return (
    <PageStub
      title="Privacy Policy"
      intro="How VoyaAfrika collects, uses and protects your personal data."
    />
  )
}
