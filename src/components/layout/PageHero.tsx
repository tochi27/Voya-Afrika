import type { ReactNode } from 'react'

import { Stagger, StaggerItem } from '@/components/motion'

/** Dark green page header used across inner pages. */
export function PageHero({
  title,
  intro,
  eyebrow,
  children,
}: {
  title: string
  intro?: string
  eyebrow?: string
  children?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden bg-green-900">
      <div
        aria-hidden
        className="hero-blob absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-sky-600/40 blur-3xl"
      />
      <div
        aria-hidden
        className="hero-blob hero-blob-delay absolute -bottom-40 -left-32 -z-10 size-[24rem] rounded-full bg-orange-600/30 blur-3xl"
      />
      <Stagger immediate stagger={0.12} className="container-site py-16 sm:py-20">
        {eyebrow && (
          <StaggerItem as="p" className="eyebrow text-orange-400">
            {eyebrow}
          </StaggerItem>
        )}
        <StaggerItem as="h1" className="mt-2 text-3xl text-white sm:text-5xl">
          {title}
        </StaggerItem>
        {intro && (
          <StaggerItem as="p" className="mt-4 max-w-2xl text-lg text-white/80">
            {intro}
          </StaggerItem>
        )}
        {children}
      </Stagger>
    </section>
  )
}
