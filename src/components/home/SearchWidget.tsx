'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { BedDouble, Car, Compass, Palmtree, Plane, Search } from 'lucide-react'

import { easeOut } from '@/components/motion'
import { cn } from '@/lib/utils'

const tabs = [
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'hotels', label: 'Hotels', icon: BedDouble },
  { id: 'tours', label: 'Tours', icon: Compass },
  { id: 'vacations', label: 'Vacations', icon: Palmtree },
  { id: 'transfers', label: 'Airport Transfers', icon: Car },
] as const

type TabId = (typeof tabs)[number]['id']

const fields: Record<TabId, { label: string; placeholder: string; type?: string }[]> = {
  flights: [
    { label: 'From', placeholder: 'Lagos (LOS)' },
    { label: 'To', placeholder: 'Nairobi (NBO)' },
    { label: 'Departure', placeholder: '', type: 'date' },
    { label: 'Travellers', placeholder: '1 adult, Economy' },
  ],
  hotels: [
    { label: 'Destination', placeholder: 'City or hotel name' },
    { label: 'Check-in', placeholder: '', type: 'date' },
    { label: 'Check-out', placeholder: '', type: 'date' },
    { label: 'Guests & rooms', placeholder: '2 guests, 1 room' },
  ],
  tours: [
    { label: 'Destination', placeholder: 'Where to?' },
    { label: 'Activity', placeholder: 'Safari, culture, adventure…' },
    { label: 'Date', placeholder: '', type: 'date' },
  ],
  vacations: [
    { label: 'Destination', placeholder: 'Zanzibar, Cape Town, Dubai…' },
    { label: 'Holiday type', placeholder: 'Honeymoon, family, luxury…' },
    { label: 'Travel month', placeholder: '', type: 'month' },
  ],
  transfers: [
    { label: 'Pickup', placeholder: 'Airport or address' },
    { label: 'Drop-off', placeholder: 'Hotel or address' },
    { label: 'Date & time', placeholder: '', type: 'datetime-local' },
    { label: 'Passengers', placeholder: '2 passengers' },
  ],
}

export function SearchWidget() {
  const [active, setActive] = useState<TabId>('flights')

  return (
    <motion.div
      className="rounded-card bg-white p-4 shadow-2xl shadow-green-900/20 sm:p-6"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: easeOut, delay: 0.9 }}
    >
      <div role="tablist" aria-label="Search travel" className="flex gap-1 overflow-x-auto pb-3">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={active === id}
            onClick={() => setActive(id)}
            className={cn(
              'relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300',
              active === id ? 'text-white' : 'text-charcoal hover:bg-sand',
            )}
          >
            {active === id && (
              <motion.span
                layoutId="search-tab-pill"
                className="absolute inset-0 -z-0 rounded-full bg-green-600"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <Icon className="relative size-4" aria-hidden />
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {/* TODO: submit to /flights, /hotels etc. once search providers are integrated */}
      <form role="tabpanel" className="flex flex-col gap-3 lg:flex-row">
        <AnimatePresence mode="popLayout" initial={false}>
          {fields[active].map((f, i) => (
            <motion.label
              key={`${active}-${f.label}`}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.35, ease: easeOut, delay: i * 0.05 },
              }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-line px-4 py-2.5 transition-[border-color,box-shadow] duration-200 focus-within:border-sky-400 focus-within:shadow-[0_0_0_4px_var(--color-sky-50)]"
            >
              <span className="text-xs font-semibold text-charcoal-soft">{f.label}</span>
              <input
                type={f.type ?? 'text'}
                placeholder={f.placeholder}
                className="bg-transparent text-sm outline-none"
              />
            </motion.label>
          ))}
        </AnimatePresence>
        <motion.button layout type="submit" className="btn-primary group lg:px-8">
          <Search
            className="size-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12"
            aria-hidden
          />
          Search
        </motion.button>
      </form>
    </motion.div>
  )
}
