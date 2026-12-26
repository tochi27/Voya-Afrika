'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Heart, LogOut, Luggage, Settings, UserRound } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { logoutAction } from '@/app/(frontend)/actions/account'
import { cn } from '@/lib/utils'
import { useAccount } from './AccountProvider'

export const accountLinks = [
  { href: '/account', label: 'My trips', icon: Luggage },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/settings', label: 'Settings', icon: Settings },
] as const

/** Header control: "Sign in" when signed out, a dropdown with the customer's name when signed in. */
export function AccountMenu({
  className,
  inline = false,
}: {
  className?: string
  /** Mobile menu: list the account links directly instead of a dropdown. */
  inline?: boolean
}) {
  const { customer } = useAccount()
  const pathname = usePathname()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpenOn(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Loading: hold the space so the header doesn't jump.
  if (customer === undefined) {
    return <span aria-hidden className={cn('h-10 w-28 rounded-full bg-sand/60', className)} />
  }

  if (!customer) {
    const next = pathname.startsWith('/login') || pathname.startsWith('/register') ? '' : pathname
    return (
      <Link
        href={next && next !== '/' ? `/login?next=${encodeURIComponent(next)}` : '/login'}
        className={cn('btn-secondary px-4 py-2', className)}
      >
        <UserRound className="size-4" aria-hidden />
        Sign in
      </Link>
    )
  }

  const initials = `${customer.firstName[0] ?? ''}${customer.lastName[0] ?? ''}`.toUpperCase()

  if (inline) {
    return (
      <div className={cn('rounded-2xl border border-line', className)}>
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="grid size-9 place-items-center rounded-full bg-green-600 text-xs font-semibold text-white">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {customer.firstName} {customer.lastName}
            </span>
            <span className="block truncate text-xs text-charcoal-soft">{customer.email}</span>
          </span>
        </div>
        <ul className="grid p-1.5">
          {accountLinks.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sand"
              >
                <Icon className="size-4 text-green-600" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sand"
              >
                <LogOut className="size-4 text-orange-600" aria-hidden />
                Sign out
              </button>
            </form>
          </li>
        </ul>
      </div>
    )
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 text-sm font-semibold transition-colors hover:border-green-600"
      >
        <span className="grid size-8 place-items-center rounded-full bg-green-600 text-xs text-white">
          {initials}
        </span>
        <span className="max-w-28 truncate">{customer.firstName}</span>
        <ChevronDown
          className={cn('size-4 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-green-900/10"
          >
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-sm font-semibold">
                {customer.firstName} {customer.lastName}
              </p>
              <p className="truncate text-xs text-charcoal-soft">{customer.email}</p>
            </div>
            <ul className="p-1.5">
              {accountLinks.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    role="menuitem"
                    href={href}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sand"
                  >
                    <Icon className="size-4 text-green-600" aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
              <li className="mt-1 border-t border-line pt-1">
                <form action={logoutAction}>
                  <button
                    role="menuitem"
                    type="submit"
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sand"
                  >
                    <LogOut className="size-4 text-orange-600" aria-hidden />
                    Sign out
                  </button>
                </form>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
