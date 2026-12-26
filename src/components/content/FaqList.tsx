import { RichText } from '@payloadcms/richtext-lexical/react'
import { ChevronDown } from 'lucide-react'

import { Stagger, StaggerItem } from '@/components/motion'
import type { Faq } from '@/payload-types'

/** Accordion of questions using native <details>, so it works without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <Stagger as="ul" className="divide-y divide-line rounded-card border border-line bg-white">
      {faqs.map((faq) => (
        <StaggerItem as="li" key={faq.id}>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 font-semibold text-charcoal transition-colors hover:text-green-600 sm:px-6 [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-green-50 text-green-600 transition-transform duration-300 group-open:rotate-180">
                <ChevronDown className="size-4" aria-hidden />
              </span>
            </summary>
            <div className="prose-voya px-5 pb-6 text-charcoal-soft sm:px-6">
              <RichText data={faq.answer} />
            </div>
          </details>
        </StaggerItem>
      ))}
    </Stagger>
  )
}
