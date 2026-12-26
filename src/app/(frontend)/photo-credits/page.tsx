import type { Metadata } from 'next'
import Image from 'next/image'

import { PageHero } from '@/components/layout/PageHero'
import { Stagger, StaggerItem } from '@/components/motion'
import { getCreditedMedia, mediaUrl } from '@/lib/payload'

export const metadata: Metadata = { title: 'Photo Credits' }
export const revalidate = 300

export default async function PhotoCreditsPage() {
  const media = await getCreditedMedia()

  return (
    <>
      <PageHero
        eyebrow="Thank you"
        title="Photo Credits"
        intro="We are grateful to the photographers whose work appears on this website."
      />
      <section className="container-site py-14">
        {media.length === 0 ? (
          <p className="text-charcoal-soft">No third-party photos are currently in use.</p>
        ) : (
          <Stagger as="ul" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m) => {
              const img = mediaUrl(m, 'thumbnail')
              return (
                <StaggerItem as="li" key={m.id} className="flex gap-4">
                  {img && (
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                    </div>
                  )}
                  <div className="min-w-0 text-sm">
                    <p className="font-medium text-charcoal">{m.alt}</p>
                    <p className="mt-1 text-charcoal-soft">
                      Photo by {m.credit}
                      {m.license && (
                        <>
                          {' · '}
                          {m.licenseUrl ? (
                            <a
                              href={m.licenseUrl}
                              target="_blank"
                              rel="noopener noreferrer license"
                              className="text-green-600 underline"
                            >
                              {m.license}
                            </a>
                          ) : (
                            m.license
                          )}
                        </>
                      )}
                    </p>
                    {m.sourceUrl && (
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs text-green-600 underline"
                      >
                        View source
                      </a>
                    )}
                  </div>
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </section>
    </>
  )
}
