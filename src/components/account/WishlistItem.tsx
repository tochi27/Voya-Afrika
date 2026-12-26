'use client'

import { AnimatePresence, motion } from 'motion/react'

import { useAccount } from './AccountProvider'

/** Hides a wishlist card as soon as its heart is un-ticked, without reloading the page. */
export function WishlistItem({
  relationTo,
  id,
  children,
}: {
  relationTo: 'destinations' | 'tours' | 'vacations'
  id: number
  children: React.ReactNode
}) {
  const { customer, isSaved } = useAccount()
  const visible = customer === undefined || isSaved(relationTo, id)
  return (
    <AnimatePresence>
      {visible && (
        <motion.li exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25 }}>
          {children}
        </motion.li>
      )}
    </AnimatePresence>
  )
}

type WishlistRef = { relationTo: 'destinations' | 'tours' | 'vacations'; id: number }

/** Heading count that follows the hearts, so removing an item updates it straight away. */
export function WishlistHeading({ items }: { items: WishlistRef[] }) {
  const { customer, isSaved } = useAccount()
  const count =
    customer === undefined ? items.length : items.filter((i) => isSaved(i.relationTo, i.id)).length
  return (
    <>
      <h2 className="text-xl">
        Saved for later <span className="text-charcoal-soft">({count})</span>
      </h2>
      {count === 0 && (
        <p className="mt-3 text-sm text-charcoal-soft">
          Your wishlist is empty. Tap the heart on any destination, tour or vacation package to save
          it here.
        </p>
      )}
    </>
  )
}
