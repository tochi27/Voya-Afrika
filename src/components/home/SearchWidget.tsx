'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ArrowRight, BedDouble, Compass, Palmtree, Plane, Search } from 'lucide-react'

import { easeOut } from '@/components/motion'
import { TOUR_CATEGORIES, VACATION_TYPES } from '@/lib/package-types'
import { cn } from '@/lib/utils'

const tabs = [
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'hotels', label: 'Hotels', icon: BedDouble },
  { id: 'tours', label: 'Tours', icon: Compass },
  { id: 'vacations', label: 'Vacations', icon: Palmtree },
] as const

type TabId = (typeof tabs)[number]['id']

// Flights and hotels will search partner inventory once the affiliate accounts are approved.
// Until then the tab says so plainly instead of showing a search that goes nowhere.
const comingSoon: Record<'flights' | 'hotels', { title: string; text: string }> = {
  flights: {
    title: 'Flight search is coming soon',
    text: 'We are setting up flight search with our airline booking partners. Until then, send us your route and dates and our team will help.',
  },
  hotels: {
    title: 'Hotel search is coming soon',
    text: 'We are setting up hotel search with our booking partners. Until then, send us where and when you are staying and our team will help.',
  },
}

// Live partner search: the form goes to VoyaAfrika's partner notice page first.
const partnerSearch: Record<
  'flights' | 'hotels',
  { name: string; label: string; type?: string; required?: boolean; placeholder?: string }[]
> = {
  flights: [
    { name: 'origin', label: 'From', required: true, placeholder: 'Lagos (LOS)' },
    { name: 'destination', label: 'To', required: true, placeholder: 'Nairobi (NBO)' },
    { name: 'startDate', label: 'Depart', type: 'date', required: true },
    { name: 'travellers', label: 'Travellers', type: 'number', placeholder: '1' },
  ],
  hotels: [
    { name: 'destination', label: 'Destination', required: true, placeholder: 'City or area' },
    { name: 'startDate', label: 'Check-in', type: 'date', required: true },
    { name: 'endDate', label: 'Check-out', type: 'date', required: true },
    { name: 'travellers', label: 'Guests', type: 'number', placeholder: '2' },
  ],
}

const browse: Partial<
  Record<
    TabId,
    { action: string; label: string; options: readonly { value: string; label: string }[] }
  >
> = {
  tours: { action: '/tours', label: 'Activity', options: TOUR_CATEGORIES },
  vacations: { action: '/vacations', label: 'Holiday type', options: VACATION_TYPES },
}

/** `live` says which services have an approved, active partner (checked on the server). */
export function SearchWidget({ live }: { live: { flights: boolean; hotels: boolean } }) {
  const [active, setActive] = useState<TabId>('flights')
  const service = active === 'flights' || active === 'hotels' ? active : null
  const soon = service && !live[service] ? comingSoon[service] : null
  const search = service && live[service] ? partnerSearch[service] : null
  const list = browse[active]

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
            id={`search-tab-${id}`}
            role="tab"
            type="button"
            aria-selected={active === id}
            aria-controls="search-panel"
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

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          id="search-panel"
          role="tabpanel"
          aria-labelledby={`search-tab-${active}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: easeOut } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          {soon && (
            <div className="flex flex-col gap-4 rounded-xl border border-dashed border-line bg-sand/60 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-semibold">{soon.title}</p>
                <p className="mt-1 max-w-2xl text-sm text-charcoal-soft">{soon.text}</p>
              </div>
              <Link href={`/${service}#request`} className="btn-primary group shrink-0">
                Send a request
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </div>
          )}

          {search && (
            <form
              action={`/go/partner/${service}`}
              method="get"
              className="flex flex-col gap-3 lg:flex-row"
            >
              {search.map((f) => (
                <label
                  key={f.name}
                  className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-line px-4 py-2.5 transition-[border-color,box-shadow] duration-200 focus-within:border-sky-400 focus-within:shadow-[0_0_0_4px_var(--color-sky-50)]"
                >
                  <span className="text-xs font-semibold text-charcoal-soft">{f.label}</span>
                  <input
                    name={f.name}
                    type={f.type ?? 'text'}
                    required={f.required}
                    min={f.type === 'number' ? 1 : undefined}
                    max={f.type === 'number' ? 20 : undefined}
                    placeholder={f.placeholder}
                    className="bg-transparent text-sm outline-none"
                  />
                </label>
              ))}
              <button type="submit" className="btn-primary group lg:px-8">
                <Search className="size-4" aria-hidden />
                Search
              </button>
            </form>
          )}

          {list && (
            <form action={list.action} method="get" className="flex flex-col gap-3 lg:flex-row">
              <label className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-line px-4 py-2.5 transition-[border-color,box-shadow] duration-200 focus-within:border-sky-400 focus-within:shadow-[0_0_0_4px_var(--color-sky-50)]">
                <span className="text-xs font-semibold text-charcoal-soft">{list.label}</span>
                <select name="type" defaultValue="" className="bg-transparent text-sm outline-none">
                  <option value="">Any</option>
                  {list.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="btn-primary group lg:px-8">
                <Search
                  className="size-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12"
                  aria-hidden
                />
                Browse
              </button>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}
