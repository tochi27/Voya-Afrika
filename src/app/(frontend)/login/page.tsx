import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/account/AuthShell'
import { LoginForm } from '@/components/account/AuthForms'
import { getCurrentCustomer, safeNext } from '@/lib/auth'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

type Props = { searchParams: Promise<{ next?: string; saved?: string }> }

export default async function LoginPage({ searchParams }: Props) {
  const { next, saved } = await searchParams
  if (await getCurrentCustomer()) redirect(safeNext(next))

  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : '/register'
  return (
    <AuthShell
      title="Welcome back"
      intro="Sign in to see your trips, documents and wishlist."
      footer={
        <>
          New to VoyaAfrika?{' '}
          <Link href={registerHref} className="font-semibold text-green-600 hover:text-green-700">
            Create an account
          </Link>
          <p className="mt-3 text-xs">
            Booked as a guest?{' '}
            <Link href="/trip-tracker" className="text-green-600 underline">
              Track your trip with your booking reference
            </Link>
          </p>
        </>
      }
    >
      <LoginForm
        next={next}
        notice={saved ? 'Sign in or create an account to save trips to your wishlist.' : undefined}
      />
    </AuthShell>
  )
}
