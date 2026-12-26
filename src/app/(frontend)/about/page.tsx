import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { BadgeCheck, Compass, Eye, Globe, Heart, Shield, Sparkles, Target, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { PageHero } from '@/components/layout/PageHero'
import { PhotoCredit } from '@/components/media/PhotoCredit'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { getAboutPage, mediaCredit, mediaUrl } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Who we are and how VoyaAfrika makes travel across Africa and the world simpler.',
}
export const revalidate = 300

const icons = { compass: Compass, shield: Shield, heart: Heart, globe: Globe, sparkles: Sparkles, users: Users }

export default async function AboutPage() {
  const about = await getAboutPage()
  const image = mediaUrl(about.image, 'hero')
  const stats = about.stats ?? []
  const values = about.values ?? []
  const team = about.team ?? []
  const accreditations = about.accreditations ?? []

  return (
    <>
      <PageHero
        eyebrow="About VoyaAfrika"
        title="Explore Africa. Discover the world."
        intro={about.intro ?? undefined}
      />

      {/* Story */}
      <section className="container-site grid items-center gap-12 overflow-x-clip py-20 lg:grid-cols-2">
        <div>
          <Reveal as="p" className="eyebrow">
            Who we are
          </Reveal>
          <Reveal as="h2" className="mt-3 text-3xl sm:text-4xl">
            {about.storyHeading || 'Our story'}
          </Reveal>
          {about.story && (
            <Reveal className="prose-voya mt-6 text-charcoal-soft">
              <RichText data={about.story} />
            </Reveal>
          )}
        </div>
        {image && (
          <Reveal className="relative">
            <div
              aria-hidden
              className="absolute -inset-4 -z-10 rotate-2 rounded-[1.75rem] bg-gradient-to-br from-orange-100 to-sky-100"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-card shadow-xl">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <PhotoCredit credit={mediaCredit(about.image)} className="absolute right-3 bottom-3" />
            </div>
          </Reveal>
        )}
      </section>

      {/* Key facts */}
      {stats.length > 0 && (
        <section className="bg-green-900">
          <Stagger className="container-site grid grid-cols-2 gap-8 py-14 text-center lg:grid-cols-4"
          >
            {stats.map((s) => (
              <StaggerItem key={s.id ?? s.label}>
                <p className="font-heading text-4xl font-bold text-orange-400 sm:text-5xl">
                  {s.value}
                </p>
                <p className="mt-2 text-sm text-white/75">{s.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Mission & vision */}
      {(about.mission || about.vision) && (
        <section className="container-site grid gap-6 py-20 md:grid-cols-2">
          {[
            { icon: Target, title: 'Our mission', text: about.mission, tone: 'bg-green-50 text-green-600' },
            { icon: Eye, title: 'Our vision', text: about.vision, tone: 'bg-orange-50 text-orange-600' },
          ]
            .filter((c) => c.text)
            .map(({ icon: Icon, title, text, tone }) => (
              <Reveal
                key={title}
                className="rounded-card border border-line bg-white p-8 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span className={`grid size-12 place-items-center rounded-xl ${tone}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <h2 className="mt-5 text-2xl">{title}</h2>
                <p className="mt-3 text-charcoal-soft">{text}</p>
              </Reveal>
            ))}
        </section>
      )}

      {/* Values */}
      {values.length > 0 && (
        <section className="bg-sand py-20">
          <div className="container-site">
            <Reveal as="p" className="eyebrow">
              What we stand for
            </Reveal>
            <Reveal as="h2" className="mt-3 text-3xl sm:text-4xl">
              Our values
            </Reveal>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((v) => {
                const Icon = icons[v.icon ?? 'compass'] ?? Compass
                return (
                  <StaggerItem
                    key={v.id ?? v.title}
                    className="group rounded-card bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <span className="grid size-12 place-items-center rounded-xl bg-green-600 text-white transition-colors duration-300 group-hover:bg-orange-500">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-lg">{v.title}</h3>
                    <p className="mt-2 text-sm text-charcoal-soft">{v.description}</p>
                  </StaggerItem>
                )
              })}
            </Stagger>
          </div>
        </section>
      )}

      {/* Team */}
      {team.length > 0 && (
        <section className="container-site py-20">
          <Reveal as="p" className="eyebrow">
            The people behind your trips
          </Reveal>
          <Reveal as="h2" className="mt-3 text-3xl sm:text-4xl">
            Meet the team
          </Reveal>
          <Stagger as="ul" className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m) => {
              const photo = mediaUrl(m.photo, 'card')
              return (
                <StaggerItem as="li" key={m.id ?? m.name}>
                  <div className="relative aspect-square overflow-hidden rounded-card bg-green-50">
                    {photo ? (
                      <Image
                        src={photo.url}
                        alt={m.name}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid size-full place-items-center font-heading text-5xl font-bold text-green-600">
                        {m.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-lg">{m.name}</h3>
                  <p className="text-sm font-medium text-orange-600">{m.role}</p>
                  {m.bio && <p className="mt-2 text-sm text-charcoal-soft">{m.bio}</p>}
                </StaggerItem>
              )
            })}
          </Stagger>
        </section>
      )}

      {/* Accreditations */}
      {accreditations.length > 0 && (
        <section className="container-site pb-20">
          <Reveal className="rounded-card border border-line p-8">
            <h2 className="text-xl">Registered and accredited</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {accreditations.map((a) => (
                <li key={a.id ?? a.name} className="flex gap-3">
                  <BadgeCheck className="size-5 shrink-0 text-green-600" aria-hidden />
                  <span className="text-sm">
                    <strong className="block text-charcoal">{a.name}</strong>
                    {a.detail && <span className="text-charcoal-soft">{a.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {/* Call to action */}
      <section className="container-site pb-24">
        <Reveal className="relative isolate overflow-hidden rounded-card bg-gradient-to-br from-green-800 to-green-600 px-8 py-14 text-center text-white sm:px-16">
          <div
            aria-hidden
            className="absolute -top-20 -right-20 -z-10 size-72 rounded-full bg-orange-500/30 blur-3xl"
          />
          <h2 className="text-3xl text-white sm:text-4xl">Ready to start your journey?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">
            Browse our tours and vacations, or tell us about the trip you have in mind.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tours" className="btn-primary">
              Explore tours
            </Link>
            <Link href="/contact" className="btn-ghost-light">
              Talk to our team
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
