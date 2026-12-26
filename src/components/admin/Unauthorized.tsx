import { ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { adminSignOutAction } from './actions'

/** Replaces Payload's "Unauthorized" screen with one whose sign-out works for any account. */
export function Unauthorized({ initPageResult }: AdminViewServerProps) {
  const user = initPageResult.req.user as { email?: string; collection?: string } | null
  const isCustomer = user?.collection === 'customers'

  return (
    <div className="va-unauthorized">
      <span className="va-unauthorized__icon">
        <ShieldAlert size={28} aria-hidden />
      </span>
      <h1>{isCustomer ? 'This is a customer account' : 'No access to the admin'}</h1>
      <p>
        {isCustomer ? (
          <>
            You are signed in to the website as <strong>{user?.email}</strong>. Customer accounts
            cannot open the admin. Sign out, then sign in with your staff account.
          </>
        ) : user ? (
          <>
            <strong>{user.email}</strong> does not have access to this page. Ask an admin to check
            your role, or sign in with a different account.
          </>
        ) : (
          'Please sign in with a staff account.'
        )}
      </p>
      <form action={adminSignOutAction}>
        <button type="submit" className="va-unauthorized__btn">
          Sign out and switch account
        </button>
      </form>
      <Link href="/" className="va-unauthorized__link">
        Back to the website
      </Link>
    </div>
  )
}
