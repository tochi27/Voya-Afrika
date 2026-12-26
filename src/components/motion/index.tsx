'use client'

import { motion, MotionConfig, type Variants } from 'motion/react'
import type { ReactNode } from 'react'

/** Smooth "expo out" curve used across the site. */
export const easeOut = [0.22, 1, 0.36, 1] as const

/**
 * Wraps the app so every animation respects the visitor's
 * "reduce motion" OS setting (transforms are skipped, fades stay).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  /** Distance travelled upwards while fading in, in px. */
  y?: number
  as?: 'div' | 'section' | 'li' | 'p' | 'h2' | 'span'
}

/** Fades and lifts its content into view once, when scrolled to. */
export function Reveal({ children, className, delay = 0, y = 24, as = 'div' }: RevealProps) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.7, ease: easeOut, delay }}
    >
      {children}
    </Tag>
  )
}

const staggerParent = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
}

type StaggerProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'ul' | 'ol'
  stagger?: number
  delay?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
}

/** Reveals its <StaggerItem> children one after another. */
export function Stagger({
  children,
  className,
  as = 'div',
  stagger = 0.08,
  delay = 0,
  immediate = false,
}: StaggerProps) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      {...(immediate
        ? { animate: 'show' }
        : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -80px 0px' } })}
    >
      {children}
    </Tag>
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'p' | 'h1' | 'span'
}) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={staggerChild}>
      {children}
    </Tag>
  )
}
