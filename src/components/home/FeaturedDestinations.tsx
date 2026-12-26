'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { WishlistButton } from '@/components/account/WishlistButton'
import { easeOut, Reveal } from '@/components/motion'
import { cn } from '@/lib/utils'

export type DestinationCard = {
  id: number
  name: string
  slug: string
  country: string
  international: boolean
  summary: string
  image: { url: string; alt: string } | null
}

const filters = [
  { id: 'all', label: 'All' },
  { id: 'africa', label: 'Africa' },
  { id: 'world', label: 'The World' },
] as const

type FilterId = (typeof filters)[number]['id']

const LG_SPAN = ['', '', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-4']

/**
 * Layout classes so the grid never ends with empty cells: the first card is
 * large (2x2) when there are enough destinations, and the last card stretches
 * to fill whatever is left of the final row.
 */
function layoutFor(i: number, n: number) {
  // Small sets: split the row evenly instead of featuring one card.
  if (n === 1) return 'sm:col-span-2 lg:col-span-4'
  if (n === 2) return 'lg:col-span-2'
  if (n === 3) return i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
  if (n === 4) return ''

  // Five or more: first card is large (2x2); the last card fills the final row.
  if (i === 0) return 'sm:col-span-2 sm:row-span-2'
  if (i !== n - 1) return ''
  const cells = n + 3
  const lgRemainder = cells % 4
  const smRemainder = cells % 2
  return cn(smRemainder && 'sm:col-span-2', lgRemainder && LG_SPAN[4 - lgRemainder + 1])
}

export function FeaturedDestinations({ destinations }: { destinations: DestinationCard[] }) {
  const [filter, setFilter] = useState<FilterId>('all')

  const visible = destinations.filter((d) =>
    filter === 'all' ? true : filter === 'africa' ? !d.international : d.international,
  )
  const big = (i: number) => i === 0 && visible.length >= 5

  return (
    <>
      <Reveal delay={0.1} className="mt-8 flex gap-2" as="div">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={cn(
              'relative rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-300',
              filter === f.id ? 'text-white' : 'text-charcoal hover:bg-sand',
            )}
          >
            {filter === f.id && (
              <motion.span
                layoutId="destination-filter"
                className="absolute inset-0 rounded-full bg-charcoal"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{f.label}</span>
          </button>
        ))}
      </Reveal>

      <motion.ul layout className="mt-8 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((d, i) => (
            <motion.li
              key={d.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: easeOut, delay: i * 0.04 }}
              className={cn('relative', layoutFor(i, visible.length))}
            >
              <Link
                href={`/tours?destination=${d.slug}`}
                className="group relative block size-full overflow-hidden rounded-card bg-green-900"
              >
                {d.image && (
                  <Image
                    src={d.image.url}
                    alt={d.image.alt}
                    fill
                    sizes={
                      big(i) ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'
                    }
                    className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <ArrowUpRight
                  className="absolute top-4 right-16 size-9 rounded-full bg-white/90 p-2 text-charcoal opacity-0 transition duration-300 group-hover:opacity-100"
                  aria-hidden
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="flex items-center gap-1 text-xs font-medium text-white/80">
                    <MapPin className="size-3.5" aria-hidden />
                    {d.country}
                  </p>
                  <h3 className={cn('mt-1 text-white', big(i) ? 'text-3xl' : 'text-xl')}>
                    {d.name}
                  </h3>
                  <p
                    className={cn(
                      'max-h-0 overflow-hidden text-sm text-white/85 opacity-0 transition-all duration-500 group-hover:mt-2 group-hover:max-h-24 group-hover:opacity-100',
                      big(i) && 'sm:mt-2 sm:max-h-24 sm:opacity-100',
                    )}
                  >
                    {d.summary}
                  </p>
                </div>
              </Link>
              <WishlistButton
                relationTo="destinations"
                id={d.id}
                title={d.name}
                className="absolute top-4 right-4"
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  )
}
