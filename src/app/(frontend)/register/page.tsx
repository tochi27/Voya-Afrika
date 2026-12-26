import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/account/AuthShell'
import { RegisterForm } from '@/components/account/AuthForms'
import { getCurrentCustomer, safeNext } from '@/lib/auth'

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } }

type Props = { searchParams: Promise<{ next?: string }> }

export default async function RegisterPage({ searchParams }: Props) {
  const { next } = await searchParams
  if (await getCurrentCustomer()) redirect(safeNext(next))

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : '/login'
  return (
    <AuthShell
      wide
      title="Create your account"
      intro="Keep your bookings, travel documents and saved trips in one place. You can still book as a guest if you prefer."
      footer={
        <>
          Already have an account?{' '}
          <Link href={loginHref} className="font-semibold text-green-600 hover:text-green-700">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm next={next} />
    </AuthShell>
  )
}
