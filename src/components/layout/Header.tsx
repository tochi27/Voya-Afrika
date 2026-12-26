'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'

import { AccountMenu } from '@/components/account/AccountMenu'
import { Logo } from '@/components/brand/Logo'
import { easeOut } from '@/components/motion'
import { mainNav } from '@/lib/site'
import { cn } from '@/lib/utils'

export function Header() {
  const pathname = usePathname()
  // Menu is tied to the path it was opened on, so it closes itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <motion.header
      initial={{ y: -64 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: easeOut }}
      className={cn(
        'sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-[box-shadow,border-color] duration-300',
        scrolled ? 'border-transparent shadow-lg shadow-green-900/5' : 'border-line',
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="VoyaAfrika home"
          className="transition-transform duration-300 hover:scale-[1.03]"
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.slice(1).map((item) => {
              const active = isActive(item.href)
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    className={cn(
                      'block rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 hover:text-green-600',
                      active ? 'text-green-600' : 'text-charcoal',
                    )}
                  >
                    {item.label}
                  </Link>
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-orange-500"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <AccountMenu className="hidden sm:inline-flex" />
          <button
            type="button"
            className="rounded-full p-2 text-charcoal transition-colors hover:bg-sand xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? 'close' : 'open'}
                className="block"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {open ? <X className="size-6" /> : <Menu className="size-6" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            className="overflow-hidden border-t border-line bg-white xl:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: easeOut }}
          >
            <motion.ul
              className="container-site grid gap-1 py-4"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.035, delayChildren: 0.05 } } }}
            >
              {mainNav.map((item) => (
                <motion.li
                  key={item.href}
                  variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0 } }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      'block rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-sand',
                      isActive(item.href) ? 'text-green-600' : 'text-charcoal',
                    )}
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
              <li className="pt-2 sm:hidden">
                <AccountMenu inline className="w-full" />
              </li>
            </motion.ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
