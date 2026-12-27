import { Compass, Globe2, Layers, Route, ShieldCheck } from 'lucide-react'

import { Reveal, Stagger, StaggerItem } from '@/components/motion'

const pillars = [
  {
    icon: Layers,
    title: 'Convenience',
    text: 'Essential travel services brought together in one place, with more added as we grow.',
    accent: 'bg-green-50 text-green-600',
  },
  {
    icon: Compass,
    title: 'Discovery',
    text: 'Destination guides and travel ideas across Africa and beyond, to help you plan with confidence.',
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    icon: Globe2,
    title: 'Accessibility',
    text: 'Prices in naira or US dollars, and a team that understands where you are travelling from.',
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    icon: ShieldCheck,
    title: 'Trust',
    text: 'Clear booking conditions, and we always tell you when one of our partners handles your booking.',
    accent: 'bg-gold-100 text-gold-600',
  },
  {
    icon: Route,
    title: 'Connected travel',
    text: 'Your enquiries, bookings and trip details together in one account, before, during and after your journey.',
    accent: 'bg-green-50 text-green-600',
  },
]

export function WhyChoose() {
  return (
    <section className="bg-sand py-24">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal as="p" className="eyebrow">
            Why choose VoyaAfrika?
          </Reveal>
          <Reveal as="h2" delay={0.05} className="mt-2 text-3xl sm:text-4xl">
            Travel made simpler, from first idea to safe return
          </Reveal>
          <Reveal as="p" delay={0.1} className="mt-4 text-charcoal-soft">
            We are building one connected place to plan your travel — with strong African roots and
            a global outlook.
          </Reveal>
        </div>

        <Stagger as="ul" className="grid gap-4 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, title, text, accent }, i) => (
            <StaggerItem
              as="li"
              key={title}
              className={i === pillars.length - 1 ? 'sm:col-span-2' : undefined}
            >
              <div className="group h-full rounded-card border border-line bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/5">
                <span
                  className={`grid size-12 place-items-center rounded-2xl ${accent} transition-transform duration-500 group-hover:rotate-[360deg]`}
                >
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
