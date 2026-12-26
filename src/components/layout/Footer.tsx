import Link from 'next/link'

import { Logo } from '@/components/brand/Logo'
import { Stagger, StaggerItem } from '@/components/motion'
import { companyNav, legalNav, mainNav, site } from '@/lib/site'

export function Footer() {
  const services = mainNav.filter(
    (i) => i.href !== '/' && i.href !== '/blog' && i.href !== '/support',
  )

  return (
    <footer className="bg-green-900 text-white/80">
      <section className="border-b border-white/10">
        <div className="container-site flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl text-white">Travel inspiration in your inbox</h2>
            <p className="mt-1 text-sm">Destination guides, travel tips and exclusive offers.</p>
          </div>
          {/* TODO: wire to newsletter provider */}
          <form className="flex w-full max-w-md gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-full bg-white px-5 py-3 text-sm text-charcoal placeholder:text-charcoal-soft"
            />
            <button type="submit" className="btn-primary">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <Stagger className="container-site grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <Logo tone="light" showTagline />
          <p className="mt-4 max-w-xs text-sm">{site.description}</p>
          {/* TODO: contact details and social links from Site Settings global */}
        </StaggerItem>
        <FooterColumn title="Services" items={services} />
        <FooterColumn title="Company" items={companyNav} />
        <FooterColumn title="Policies" items={legalNav} />
      </Stagger>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </p>
          <p className="flex gap-4">
            <Link href="/photo-credits" className="hover:text-orange-400">
              Photo credits
            </Link>
            <span>{site.tagline}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  items,
}: {
  title: string
  items: { label: string; href: string }[]
}) {
  return (
    <StaggerItem>
      <h3 className="text-sm font-semibold tracking-wide text-white uppercase">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="inline-block transition duration-200 hover:translate-x-1 hover:text-orange-400"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </StaggerItem>
  )
}
