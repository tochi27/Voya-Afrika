import type { Metadata } from 'next'

import { PageStub } from '@/components/layout/PageStub'

export const metadata: Metadata = { title: 'Terms and Conditions' }

export default function Page() {
  return (
    <PageStub title="Terms and Conditions" intro="The terms that govern your use of VoyaAfrika." />
  )
}
