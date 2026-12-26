import Link from 'next/link'
import {
  ArrowUpRight,
  BedDouble,
  Car,
  Compass,
  FileCheck2,
  MapPinned,
  Palmtree,
  Plane,
} from 'lucide-react'

import { AboutSection } from '@/components/home/AboutSection'
import { FeaturedDestinations } from '@/components/home/FeaturedDestinations'
import { FeaturedExperiences } from '@/components/home/FeaturedExperiences'
import { Hero } from '@/components/home/Hero'
import { SearchWidget } from '@/components/home/SearchWidget'
import { SectionHeading } from '@/components/home/SectionHeading'
import { Testimonials } from '@/components/home/Testimonials'
import { TravelInspiration } from '@/components/home/TravelInspiration'
import { WhyChoose } from '@/components/home/WhyChoose'
import { Stagger, StaggerItem } from '@/components/motion'
import {
  getApprovedTestimonials,
  getFeaturedDestinations,
  getFeaturedExperiences,
  getLatestPosts,
  mediaUrl,
} from '@/lib/payload'

// Re-fetch CMS content at most once a minute.
export const revalidate = 60

const services = [
  {
    title: 'Flights',
    href: '/flights',
    icon: Plane,
    text: 'Compare fares across Africa and worldwide.',
  },
  {
    title: 'Hotels',
    href: '/hotels',
    icon: BedDouble,
    text: 'From boutique lodges to city hotels.',
  },
  {
    title: 'Tours',
    href: '/tours',
    icon: Compass,
    text: 'Safaris, culture and adventure, curated.',
  },
  {
    title: 'Vacations',
    href: '/vacations',
    icon: Palmtree,
    text: 'Honeymoons, family and luxury packages.',
  },
  {
    title: 'Airport Transfers',
    href: '/airport-transfers',
    icon: Car,
    text: 'Reliable pickups, door to door.',
  },
  {
    title: 'Visa Services',
    href: '/visa-services',
    icon: FileCheck2,
    text: 'Requirements, checklists and assistance.',
  },
  {
    title: 'Trip Tracker',
    href: '/trip-tracker',
    icon: MapPinned,
    text: 'Your itinerary and journey updates.',
  },
]

export default async function HomePage() {
  const [destinations, experiences, posts, testimonials] = await Promise.all([
    getFeaturedDestinations(),
    getFeaturedExperiences(),
    getLatestPosts(3),
    getApprovedTestimonials(),
  ])

  const destinationCards = destinations.map((d) => ({
    id: d.id,
    name: d.name,
    slug: d.slug ?? '',
    country: d.country,
    international: d.region === 'international',
    summary: d.summary,
    image: mediaUrl(d.heroImage, 'card'),
  }))

  const aboutImages = [
    ...destinations.map((d) => d.heroImage),
    ...experiences.map((e) => e.heroImage),
  ]
    .map((m) => mediaUrl(m, 'card'))
    .filter((m): m is NonNullable<typeof m> => m !== null)
    .slice(1, 4)

  return (
    <>
      {/* A. Hero */}
      <Hero />

      {/* B. Search widget */}
      <section className="container-site relative z-10 -mt-28">
        <SearchWidget />
      </section>

      {/* C. Featured destinations */}
      {destinationCards.length > 0 && (
        <section id="destinations" className="container-site scroll-mt-24 pt-24">
          <SectionHeading
            eyebrow="Featured destinations"
            title="Explore Africa. Discover the world."
            intro="From island beaches and savannah plains to the world's great cities — start with a place that calls to you."
            link={{ href: '/tours', label: 'See all destinations' }}
          />
          <FeaturedDestinations destinations={destinationCards} />
        </section>
      )}

      {/* D. Services */}
      <section className="container-site py-24">
        <SectionHeading
          eyebrow="Explore our services"
          title="Everything your journey needs, in one place"
        />
        <Stagger as="ul" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ title, href, icon: Icon, text }) => (
            <StaggerItem as="li" key={href}>
              <Link
                href={href}
                className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-green-600 hover:shadow-xl hover:shadow-green-900/10"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-green-50 text-green-600 transition duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-green-600 group-hover:text-white">
                  <Icon className="size-5" aria-hidden />
                </span>
                <ArrowUpRight
                  className="absolute top-6 right-6 size-5 -translate-x-2 translate-y-2 text-green-600 opacity-0 transition duration-300 group-hover:translate-0 group-hover:opacity-100"
                  aria-hidden
                />
                <h3 className="mt-4 text-lg">{title}</h3>
                <p className="mt-1 text-sm text-charcoal-soft">{text}</p>
                {/* Sweep line along the bottom edge on hover */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-green-600 via-sky-400 to-orange-500 transition-transform duration-500 group-hover:scale-x-100"
                />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* E. Featured experiences */}
      <FeaturedExperiences experiences={experiences} />

      {/* F. Why choose VoyaAfrika */}
      <WhyChoose />

      {/* G. About */}
      <AboutSection images={aboutImages} />

      {/* H. Travel inspiration */}
      <div className="border-t border-line">
        <TravelInspiration posts={posts} />
      </div>

      {/* I. Testimonials — genuine, approved reviews only */}
      <Testimonials
        items={testimonials.map((t) => ({
          id: t.id,
          name: t.name,
          location: t.location,
          quote: t.quote,
          rating: t.rating,
          trip: t.trip,
        }))}
      />

      {/* J. Newsletter and footer live in the layout */}
    </>
  )
}
