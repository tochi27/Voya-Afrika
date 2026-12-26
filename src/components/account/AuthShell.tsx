import type { ReactNode } from 'react'

import { Reveal } from '@/components/motion'

/** Centered card on a soft brand background, used by sign-in, register and password pages. */
export function AuthShell({
  title,
  intro,
  children,
  footer,
  wide = false,
}: {
  title: string
  intro?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  return (
    <section className="relative isolate overflow-hidden bg-sand py-12 sm:py-20">
      <div
        aria-hidden
        className="hero-blob absolute -top-40 -right-32 -z-10 size-[30rem] rounded-full bg-sky-100 blur-3xl"
      />
      <div
        aria-hidden
        className="hero-blob hero-blob-delay absolute -bottom-40 -left-32 -z-10 size-[26rem] rounded-full bg-orange-100 blur-3xl"
      />
      <div className="container-site">
        <Reveal
          className={
            'mx-auto rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-10 ' +
            (wide ? 'max-w-2xl' : 'max-w-md')
          }
        >
          <h1 className="text-2xl sm:text-3xl">{title}</h1>
          {intro && <div className="mt-2 text-sm text-charcoal-soft">{intro}</div>}
          <div className="mt-8">{children}</div>
          {footer && (
            <div className="mt-8 border-t border-line pt-6 text-center text-sm text-charcoal-soft">
              {footer}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
