'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'
import { Loader2, SlidersHorizontal, X } from 'lucide-react'
import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

type Option = { value: string; label: string }

type Props = {
  typeLabel: string
  types: readonly Option[]
  destinations: { slug: string; name: string }[]
  durations: readonly Option[]
  sorts: readonly Option[]
}

/** Filter bar that keeps its state in the URL, so results are shareable and SSR-rendered. */
export function ListingFilters({ typeLabel, types, destinations, durations, sorts }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()

  const current = {
    type: params.get('type') ?? '',
    destination: params.get('destination') ?? '',
    duration: params.get('duration') ?? '',
    sort: params.get('sort') ?? 'recommended',
  }
  const active = Boolean(current.type || current.destination || current.duration)

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (value && !(key === 'sort' && value === 'recommended')) next.set(key, value)
    else next.delete(key)
    next.delete('page') // any filter change returns to page 1
    const qs = next.toString()
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }))
  }

  return (
    <div className="space-y-5">
      {/* Type chips */}
      <div
        role="group"
        aria-label={typeLabel}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {[{ value: '', label: 'All' }, ...types].map((t) => {
          const selected = current.type === t.value
          return (
            <button
              key={t.value || 'all'}
              type="button"
              aria-pressed={selected}
              onClick={() => update('type', t.value)}
              className={cn(
                'relative shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-300',
                selected
                  ? 'border-transparent text-white'
                  : 'border-line text-charcoal hover:border-green-600 hover:text-green-600',
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`chip-${pathname}`}
                  className="absolute inset-0 rounded-full bg-green-600"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* Selects */}
      <div className="flex flex-wrap items-center gap-3">
        <SlidersHorizontal className="size-4 text-charcoal-soft" aria-hidden />
        <Select
          label="Destination"
          value={current.destination}
          onChange={(v) => update('destination', v)}
          options={[
            { value: '', label: 'All destinations' },
            ...destinations.map((d) => ({ value: d.slug, label: d.name })),
          ]}
        />
        <Select
          label="Duration"
          value={current.duration}
          onChange={(v) => update('duration', v)}
          options={[{ value: '', label: 'Any duration' }, ...durations]}
        />
        <Select
          label="Sort by"
          value={current.sort}
          onChange={(v) => update('sort', v)}
          options={sorts}
        />

        {active && (
          <button
            type="button"
            onClick={() =>
              startTransition(() =>
                router.push(
                  current.sort !== 'recommended' ? `${pathname}?sort=${current.sort}` : pathname,
                  {
                    scroll: false,
                  },
                ),
              )
            }
            className="inline-flex items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700"
          >
            <X className="size-4" aria-hidden />
            Clear filters
          </button>
        )}
        {pending && (
          <Loader2 className="size-4 animate-spin text-green-600" aria-label="Updating results" />
        )}
      </div>
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: readonly Option[]
}) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'cursor-pointer appearance-none rounded-full border bg-white py-2 pr-9 pl-4 text-sm font-medium transition-colors hover:border-green-600 focus:border-sky-400',
          value && value !== 'recommended'
            ? 'border-green-600 text-green-700'
            : 'border-line text-charcoal',
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-charcoal-soft"
      >
        <path
          d="M5 7l5 5 5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </label>
  )
}
