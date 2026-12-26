'use server'

import { redirect } from 'next/navigation'

import { clearSessionCookie } from '@/lib/auth'

/**
 * Website customers and staff share Payload's login cookie. Payload's own admin
 * logout only signs out staff, so a customer session that reaches the admin gets
 * stuck on "Unauthorized". This clears whichever session is present.
 */
export async function adminSignOutAction() {
  await clearSessionCookie()
  redirect('/admin/login')
}
