'use client'

import { usePathname } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import {
  getAccountSummary,
  toggleWishlistAction,
  type AccountSummary,
  type WishlistKey,
} from '@/app/(frontend)/actions/account'

type WishlistCollection = 'destinations' | 'tours' | 'vacations'

type AccountContextValue = {
  /** undefined while loading, null when signed out. */
  customer: AccountSummary['customer'] | undefined
  isSaved: (relationTo: WishlistCollection, id: number) => boolean
  /** Returns 'login' when the visitor must sign in first. */
  toggle: (
    relationTo: WishlistCollection,
    id: number,
  ) => Promise<'saved' | 'removed' | 'login' | 'error'>
  refresh: () => void
}

const AccountContext = createContext<AccountContextValue | null>(null)

/**
 * Loads the signed-in customer in the browser (after the page renders), so public pages
 * can stay statically cached while the header and wishlist hearts still personalise.
 */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [customer, setCustomer] = useState<AccountSummary['customer'] | undefined>(undefined)
  const [wishlist, setWishlist] = useState<Set<WishlistKey>>(() => new Set())
  const [version, setVersion] = useState(0)

  // Re-check on navigation: sign in / sign out happen through redirects.
  useEffect(() => {
    let cancelled = false
    getAccountSummary()
      .then((s) => {
        if (cancelled) return
        setCustomer(s.customer)
        setWishlist(new Set(s.wishlist))
      })
      .catch(() => !cancelled && setCustomer(null))
    return () => {
      cancelled = true
    }
  }, [pathname, version])

  const refresh = useCallback(() => setVersion((v) => v + 1), [])

  const isSaved = useCallback(
    (relationTo: WishlistCollection, id: number) => wishlist.has(`${relationTo}:${id}`),
    [wishlist],
  )

  const toggle = useCallback<AccountContextValue['toggle']>(async (relationTo, id) => {
    const key: WishlistKey = `${relationTo}:${id}`
    const flip = (prev: Set<WishlistKey>) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    }
    setWishlist(flip) // optimistic
    try {
      const res = await toggleWishlistAction(relationTo, id)
      if (res.ok) return res.saved ? 'saved' : 'removed'
      setWishlist(flip) // roll back
      return res.requiresLogin ? 'login' : 'error'
    } catch {
      setWishlist(flip)
      return 'error'
    }
  }, [])

  const value = useMemo(
    () => ({ customer, isSaved, toggle, refresh }),
    [customer, isSaved, toggle, refresh],
  )
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const ctx = useContext(AccountContext)
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>')
  return ctx
}
