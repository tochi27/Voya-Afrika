'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

import { easeOut } from '@/components/motion'
import { site } from '@/lib/site'

// Curved route drawn across the hero, echoing the arrow in the logo.
const ROUTE = 'M 560 640 C 760 600, 860 330, 1080 300 S 1340 150, 1500 50'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  // Gentle parallax: background drifts slower than the content.
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])

  const words = site.tagline.split(' ')

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-green-900">
      {/* TODO: replace gradient with licensed cinematic imagery / video */}
      <motion.div aria-hidden style={{ y: bgY }} className="absolute inset-0 -z-10">
        <div className="hero-blob absolute -top-40 -right-32 size-[38rem] rounded-full bg-sky-600/50 blur-3xl" />
        <div className="hero-blob hero-blob-delay absolute -bottom-48 -left-40 size-[34rem] rounded-full bg-orange-600/45 blur-3xl" />
        <div className="hero-blob absolute top-1/3 left-1/2 size-[22rem] rounded-full bg-green-500/30 blur-3xl" />
      </motion.div>

      {/* Animated flight path */}
      <svg
        aria-hidden
        viewBox="0 0 1440 600"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      >
        <defs>
          {/* Solid stroke drawn progressively; used to reveal the dotted route. */}
          <mask id="route-reveal" maskUnits="userSpaceOnUse">
            <motion.path
              d={ROUTE}
              fill="none"
              stroke="white"
              strokeWidth={8}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.4, ease: 'easeInOut', delay: 0.4 }}
            />
          </mask>
        </defs>
        <path
          d={ROUTE}
          fill="none"
          stroke="var(--color-sky-400)"
          strokeOpacity={0.7}
          strokeWidth={2.5}
          strokeDasharray="1 12"
          strokeLinecap="round"
          mask="url(#route-reveal)"
        />
        {!reduce && (
          <g>
            <path
              d="M0 -7 L18 0 L0 7 L4 0 Z"
              fill="var(--color-orange-400)"
              transform="translate(-9 0)"
            />
            <animateMotion
              dur="14s"
              begin="2.4s"
              repeatCount="indefinite"
              rotate="auto"
              path={ROUTE}
              fill="freeze"
            />
          </g>
        )}
      </svg>

      <motion.div style={{ y: contentY }} className="container-site pt-20 pb-40 sm:pt-28 lg:pb-48">
        <motion.p
          className="eyebrow text-orange-400"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
        >
          VoyaAfrika Travel Solutions
        </motion.p>

        <h1 className="mt-4 max-w-3xl text-4xl text-white sm:text-6xl">
          {words.map((word, i) => (
            <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: easeOut, delay: 0.15 + i * 0.07 }}
              >
                {word}
                {i < words.length - 1 && '\u00A0'}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="mt-6 max-w-xl text-lg text-white/85"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut, delay: 0.7 }}
        >
          {site.description}
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut, delay: 0.85 }}
        >
          <Link href="#destinations" className="btn-primary group">
            Explore Destinations
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
          <Link href="/vacations" className="btn-ghost-light">
            Start Your Journey
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
