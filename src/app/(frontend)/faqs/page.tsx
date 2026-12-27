import type { Metadata } from 'next'
import { MessageCircleQuestion } from 'lucide-react'
import Link from 'next/link'

import { faqCategories } from '@/collections/Faqs'
import { FaqList } from '@/components/content/FaqList'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion'
import { getFaqs } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'FAQs',
  description:
    'Answers to common questions about booking, partner bookings, payments and travelling with VoyaAfrika.',
}
export const revalidate = 300

export default async function FaqsPage() {
  const faqs = await getFaqs()
  const groups = faqCategories
    .map((c) => ({ ...c, items: faqs.filter((f) => f.category === c.value) }))
    .filter((g) => g.items.length > 0)

  return (
    <>
      <PageHero
        eyebrow="Help centre"
        title="Frequently asked questions"
        intro="Quick answers about booking, partner bookings, payments and travelling with VoyaAfrika."
      />

      <section className="container-site grid gap-12 py-16 lg:grid-cols-[15rem_1fr]">
        {groups.length > 0 && (
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">Topics</p>
            <ul className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {groups.map((g) => (
                <li key={g.value}>
                  <a
                    href={`#${g.value}`}
                    className="inline-flex rounded-full border border-line px-4 py-2 text-sm font-medium text-charcoal-soft transition-colors hover:border-green-600 hover:text-green-600 lg:flex lg:rounded-lg lg:border-transparent lg:px-3"
                  >
                    {g.label}
                    <span className="ml-2 text-charcoal-soft/60">{g.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="min-w-0 space-y-14">
          {groups.length === 0 && (
            <p className="text-charcoal-soft">Questions and answers will appear here soon.</p>
          )}
          {groups.map((g) => (
            <section key={g.value} id={g.value} className="scroll-mt-28">
              <Reveal as="h2" className="mb-5 text-2xl">
                {g.label}
              </Reveal>
              <FaqList faqs={g.items} />
            </section>
          ))}

          <Reveal className="flex flex-col items-start gap-5 rounded-card bg-green-900 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10 text-orange-400">
                <MessageCircleQuestion className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="text-xl text-white">Still have a question?</h2>
                <p className="mt-1 text-sm text-white/75">
                  Our travel specialists are happy to help.
                </p>
              </div>
            </div>
            <Link href="/contact" className="btn-primary shrink-0">
              Contact us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
