import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AccountNav } from '@/components/account/AccountNav'
import { requireCustomer } from '@/lib/auth'

export const metadata: Metadata = { robots: { index: false } }

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const customer = await requireCustomer('/account')
  return (
    <>
      <section className="relative isolate overflow-hidden bg-green-900">
        <div
          aria-hidden
          className="hero-blob absolute -top-32 -right-24 -z-10 size-[24rem] rounded-full bg-sky-600/40 blur-3xl"
        />
        <div className="container-site py-10 sm:py-12">
          <p className="eyebrow text-orange-400">My account</p>
          <h1 className="mt-1 text-2xl text-white sm:text-4xl">Hello, {customer.firstName}</h1>
        </div>
      </section>
      <div className="container-site grid gap-8 py-8 lg:grid-cols-[14rem_1fr] lg:py-12">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </>
  )
}
