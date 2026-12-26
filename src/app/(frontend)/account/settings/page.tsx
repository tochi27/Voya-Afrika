import type { Metadata } from 'next'
import Link from 'next/link'

import { PasswordForm, ProfileForm } from '@/components/account/SettingsForms'
import { requireCustomer } from '@/lib/auth'

export const metadata: Metadata = { title: 'Account settings' }

export default async function SettingsPage() {
  const customer = await requireCustomer('/account/settings')
  return (
    <div className="grid gap-8">
      <section className="rounded-card border border-line bg-white p-6 sm:p-8">
        <h2 className="text-xl">Profile</h2>
        <p className="mt-1 text-sm text-charcoal-soft">
          We use these details to contact you about your bookings.
        </p>
        <div className="mt-6">
          <ProfileForm
            profile={{
              firstName: customer.firstName,
              lastName: customer.lastName,
              email: customer.email,
              phone: customer.phone,
              country: customer.country,
              marketingOptIn: customer.marketingOptIn,
            }}
          />
        </div>
      </section>

      <section className="rounded-card border border-line bg-white p-6 sm:p-8">
        <h2 className="text-xl">Password</h2>
        <div className="mt-6">
          <PasswordForm />
        </div>
      </section>

      <section className="rounded-card bg-sand/60 p-6 text-sm">
        <h2 className="text-base">Close your account</h2>
        <p className="mt-1 text-charcoal-soft">
          To delete your account and personal data, please{' '}
          <Link href="/support" className="text-green-600 underline">
            contact our support team
          </Link>
          . We keep booking records for as long as the law requires.
        </p>
      </section>
    </div>
  )
}
