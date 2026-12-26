'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { Heart, LayoutDashboard, LogOut, Luggage, Settings } from 'lucide-react'

import { logoutAction } from '@/app/(frontend)/actions/account'
import { cn } from '@/lib/utils'

const links = [
  { href: '/account', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/account/bookings', label: 'My bookings', icon: Luggage },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/settings', label: 'Settings', icon: Settings },
]

export function AccountNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Account" className="min-w-0 lg:sticky lg:top-24">
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <li key={href} className="relative shrink-0">
              {active && (
                <motion.span
                  layoutId="account-nav"
                  className="absolute inset-0 rounded-xl bg-green-50"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                  active ? 'text-green-700' : 'text-charcoal hover:bg-sand',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
        <li className="shrink-0 lg:mt-2 lg:border-t lg:border-line lg:pt-2">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap text-charcoal transition-colors hover:bg-sand"
            >
              <LogOut className="size-4 text-orange-600" aria-hidden />
              Sign out
            </button>
          </form>
        </li>
      </ul>
    </nav>
  )
}
