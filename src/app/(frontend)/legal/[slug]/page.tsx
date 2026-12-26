import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { FileWarning } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { legalSlugs, type LegalSlug } from '@/collections/LegalPages'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion'
import { getLegalPage } from '@/lib/payload'
import { cn } from '@/lib/utils'

export const revalidate = 300

type Props = { params: Promise<{ slug: string }> }

const isLegalSlug = (s: string): s is LegalSlug => legalSlugs.some((l) => l.value === s)

export function generateStaticParams() {
  return legalSlugs.map((l) => ({ slug: l.value }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (!isLegalSlug(slug)) return {}
  const page = await getLegalPage(slug)
  const fallback = legalSlugs.find((l) => l.value === slug)!.label
  return {
    title: page?.title ?? fallback,
    description: page?.summary ?? undefined,
    // Draft policies stay out of search results until they are approved.
    robots: !page || page.sample ? { index: false, follow: true } : undefined,
  }
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params
  if (!isLegalSlug(slug)) notFound()
  const page = await getLegalPage(slug)
  const label = legalSlugs.find((l) => l.value === slug)!.label

  const updated = page?.lastUpdated
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(page.lastUpdated),
      )
    : null

  return (
    <>
      <PageHero eyebrow="Policies" title={page?.title ?? label} intro={page?.summary ?? undefined}>
        {updated && <p className="mt-6 text-sm text-white/60">Last updated {updated}</p>}
      </PageHero>

      <section className="container-site grid gap-12 py-16 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Policies</p>
          <ul className="mt-4 space-y-1">
            {legalSlugs.map((l) => (
              <li key={l.value}>
                <Link
                  href={`/legal/${l.value}`}
                  aria-current={l.value === slug ? 'page' : undefined}
                  className={cn(
                    'block rounded-lg px-3 py-2 text-sm transition-colors',
                    l.value === slug
                      ? 'bg-green-50 font-semibold text-green-700'
                      : 'text-charcoal-soft hover:bg-sand hover:text-green-600',
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 max-w-3xl">
          {(!page || page.sample) && (
            <Reveal className="mb-10 flex gap-4 rounded-card border border-orange-100 bg-orange-50 p-5 text-sm">
              <FileWarning className="size-5 shrink-0 text-orange-600" aria-hidden />
              <p className="text-charcoal">
                <strong>Draft policy.</strong> This page is being finalised and may change before
                launch. For questions about a booking, please{' '}
                <Link href="/contact" className="font-semibold text-green-600 underline">
                  contact us
                </Link>
                .
              </p>
            </Reveal>
          )}

          {page ? (
            <Reveal className="prose-voya">
              <RichText data={page.body} />
            </Reveal>
          ) : (
            <p className="text-charcoal-soft">This policy will be published here soon.</p>
          )}
        </div>
      </section>
    </>
  )
}
