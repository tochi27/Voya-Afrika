import type { Metadata } from 'next'
import Link from 'next/link'

import { AuthShell } from '@/components/account/AuthShell'
import { ForgotPasswordForm } from '@/components/account/AuthForms'

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } }

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot your password?"
      intro="Enter the email you signed up with and we'll send you a link to choose a new one."
      footer={
        <Link href="/login" className="font-semibold text-green-600 hover:text-green-700">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
