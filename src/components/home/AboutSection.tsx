import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { LogoMark } from '@/components/brand/LogoMark'
import { Reveal } from '@/components/motion'

type Img = { url: string; alt: string }

export function AboutSection({ images }: { images: Img[] }) {
  const [a, b, c] = images

  return (
    <section className="container-site grid items-center gap-14 py-24 lg:grid-cols-2 lg:gap-20">
      {/* Image collage */}
      <div className="relative mx-auto aspect-square w-full max-w-lg">
        {a && (
          <Reveal
            y={40}
            className="absolute inset-y-0 left-0 w-[62%] overflow-hidden rounded-card shadow-2xl"
          >
            <Image
              src={a.url}
              alt={a.alt}
              fill
              sizes="(min-width: 1024px) 30vw, 60vw"
              className="object-cover"
            />
          </Reveal>
        )}
        {b && (
          <Reveal
            y={40}
            delay={0.15}
            className="absolute top-0 right-0 h-[46%] w-[34%] overflow-hidden rounded-card shadow-xl"
          >
            <Image src={b.url} alt={b.alt} fill sizes="20vw" className="object-cover" />
          </Reveal>
        )}
        {c && (
          <Reveal
            y={40}
            delay={0.3}
            className="absolute right-0 bottom-0 h-[50%] w-[34%] overflow-hidden rounded-card shadow-xl"
          >
            <Image src={c.url} alt={c.alt} fill sizes="20vw" className="object-cover" />
          </Reveal>
        )}
        <Reveal
          delay={0.45}
          className="absolute -bottom-6 left-[38%] grid size-28 place-items-center rounded-full bg-white shadow-2xl"
        >
          <LogoMark className="spin-slow size-16" />
        </Reveal>
      </div>

      {/* Copy */}
      <div>
        <Reveal as="p" className="eyebrow">
          About VoyaAfrika
        </Reveal>
        <Reveal as="h2" delay={0.05} className="mt-2 text-3xl sm:text-4xl">
          African roots. A world of possibilities.
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-5 leading-relaxed text-charcoal-soft">
          With Africa at the heart of our identity and the world as our destination, VoyaAfrika is
          building a technology-driven travel platform designed to simplify the entire travel
          experience.
        </Reveal>
        <Reveal as="p" delay={0.15} className="mt-4 leading-relaxed text-charcoal-soft">
          We are particularly passionate about making international travel easier for Africans,
          while helping international travellers discover the richness, diversity and opportunities
          Africa has to offer.
        </Reveal>
        <Reveal delay={0.2} className="mt-8">
          <Link href="/about" className="btn-secondary group">
            Our story
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
