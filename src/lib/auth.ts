import 'server-only'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { generateExpiredPayloadCookie, generatePayloadCookie } from 'payload/shared'
import { cache } from 'react'

import type { Customer } from '@/payload-types'

import { getPayloadClient } from './payload'

/** The signed-in customer for this request, or null (staff sessions don't count). */
export const getCurrentCustomer = cache(async (): Promise<Customer | null> => {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return user?.collection === 'customers' ? (user as Customer & { collection: 'customers' }) : null
})

/** For protected pages: returns the customer or redirects to sign-in. */
export async function requireCustomer(next: string): Promise<Customer> {
  const customer = await getCurrentCustomer()
  if (!customer) redirect(`/login?next=${encodeURIComponent(next)}`)
  return customer
}

async function customersAuthConfig() {
  const payload = await getPayloadClient()
  return {
    collectionAuthConfig: payload.collections.customers.config.auth,
    cookiePrefix: payload.config.cookiePrefix,
  }
}

/** Sets Payload's standard HTTP-only session cookie. */
export async function setSessionCookie(token: string) {
  const cookie = generatePayloadCookie({
    ...(await customersAuthConfig()),
    token,
    returnCookieAsObject: true,
  })
  const jar = await cookies()
  jar.set(cookie.name, cookie.value ?? '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: cookie.expires ? new Date(cookie.expires) : undefined,
    domain: cookie.domain,
  })
}

export async function clearSessionCookie() {
  const cookie = generateExpiredPayloadCookie({
    ...(await customersAuthConfig()),
    returnCookieAsObject: true,
  })
  const jar = await cookies()
  jar.delete({ name: cookie.name, path: '/', domain: cookie.domain })
}

/** Only allow same-site relative redirects after sign-in. */
export function safeNext(next: string | null | undefined, fallback = '/account') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback
  }
  return next
}
