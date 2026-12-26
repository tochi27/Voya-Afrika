import type { Metadata } from 'next'
import Link from 'next/link'

import { AuthShell } from '@/components/account/AuthShell'
import { ResetPasswordForm } from '@/components/account/AuthForms'
import { FormAlert } from '@/components/account/fields'

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } }

type Props = { searchParams: Promise<{ token?: string }> }

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams
  return (
    <AuthShell title="Choose a new password">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="grid gap-4">
          <FormAlert tone="error">This link is missing its reset code.</FormAlert>
          <Link href="/forgot-password" className="btn-primary w-full">
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  )
}
