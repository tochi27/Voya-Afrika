import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { Reveal } from '@/components/motion'
import { cn } from '@/lib/utils'

type Props = {
  eyebrow: string
  title: string
  intro?: string
  link?: { href: string; label: string }
  tone?: 'light' | 'dark'
  align?: 'left' | 'center'
  children?: ReactNode
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  link,
  tone = 'dark',
  align = 'left',
  children,
}: Props) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        align === 'center'
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between',
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <Reveal as="p" className={cn('eyebrow', tone === 'light' && 'text-orange-400')}>
          {eyebrow}
        </Reveal>
        <Reveal
          as="h2"
          delay={0.05}
          className={cn('mt-2 text-3xl sm:text-4xl', tone === 'light' && 'text-white')}
        >
          {title}
        </Reveal>
        {intro && (
          <Reveal
            as="p"
            delay={0.1}
            className={cn(
              'mt-3 text-base',
              tone === 'light' ? 'text-white/75' : 'text-charcoal-soft',
            )}
          >
            {intro}
          </Reveal>
        )}
      </div>
      {children}
      {link && (
        <Reveal delay={0.15} className="shrink-0">
          <Link
            href={link.href}
            className={cn(
              'group inline-flex items-center gap-2 text-sm font-semibold',
              tone === 'light'
                ? 'text-white hover:text-orange-400'
                : 'text-green-600 hover:text-green-700',
            )}
          >
            {link.label}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>
      )}
    </div>
  )
}
