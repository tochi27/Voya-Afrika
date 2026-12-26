'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { easeOut, Reveal } from '@/components/motion'
import { cn } from '@/lib/utils'

export type TestimonialItem = {
  id: number
  name: string
  location?: string | null
  quote: string
  rating?: number | null
  trip?: string | null
}

/** Rendered only when approved, consented reviews exist. */
export function Testimonials({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (items.length < 2 || paused || reduce) return
    const t = setInterval(() => {
      setDirection(1)
      setIndex((i) => (i + 1) % items.length)
    }, 7000)
    return () => clearInterval(t)
  }, [items.length, paused, reduce])

  if (!items.length) return null
  const current = items[index]

  const go = (delta: number) => {
    setDirection(delta)
    setIndex((i) => (i + delta + items.length) % items.length)
  }

  return (
    <section
      className="bg-sand py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container-site max-w-4xl text-center">
        <Reveal as="p" className="eyebrow">
          Traveller stories
        </Reveal>
        <Reveal as="h2" delay={0.05} className="mt-2 text-3xl sm:text-4xl">
          What our travellers say
        </Reveal>

        <Reveal delay={0.1} className="relative mt-12 min-h-64">
          <Quote className="mx-auto size-10 text-orange-500" aria-hidden />
          <AnimatePresence mode="wait" custom={direction}>
            <motion.figure
              key={current.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.45, ease: easeOut }}
              aria-live="polite"
            >
              {current.rating ? (
                <div
                  className="mt-6 flex justify-center gap-1"
                  aria-label={`${current.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'size-5',
                        i < current.rating! ? 'fill-gold-400 text-gold-400' : 'text-line',
                      )}
                      aria-hidden
                    />
                  ))}
                </div>
              ) : null}
              <blockquote className="mt-6 font-heading text-xl leading-relaxed font-semibold text-charcoal sm:text-2xl">
                “{current.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm text-charcoal-soft">
                <strong className="text-charcoal">{current.name}</strong>
                {current.location && <> · {current.location}</>}
                {current.trip && <span className="block text-green-600">{current.trip}</span>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </Reveal>

        {items.length > 1 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous review"
              className="grid size-10 place-items-center rounded-full border border-line bg-white transition hover:border-green-600 hover:text-green-600"
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="flex gap-2">
              {items.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go(i - index)}
                  aria-label={`Show review ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    'h-2 rounded-full transition-all duration-500',
                    i === index ? 'w-8 bg-green-600' : 'w-2 bg-line hover:bg-charcoal-soft',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next review"
              className="grid size-10 place-items-center rounded-full border border-line bg-white transition hover:border-green-600 hover:text-green-600"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
