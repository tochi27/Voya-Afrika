import { Reveal, Stagger, StaggerItem } from '@/components/motion'

import { PageHero } from './PageHero'

type PageStubProps = {
  title: string
  intro: string
  /** Planned features, shown until the page is built */
  planned?: string[]
}

/** Temporary page scaffold used until each section is implemented. */
export function PageStub({ title, intro, planned = [] }: PageStubProps) {
  return (
    <>
      <PageHero title={title} intro={intro} />
      {planned.length > 0 && (
        <section className="container-site py-14">
          <Reveal as="p" className="eyebrow">
            Coming soon
          </Reveal>
          <Stagger as="ul" className="mt-4 grid gap-3 sm:grid-cols-2">
            {planned.map((item) => (
              <StaggerItem
                as="li"
                key={item}
                className="rounded-xl border border-dashed border-line bg-sand px-4 py-3 text-sm transition-colors duration-300 hover:border-green-600 hover:bg-green-50"
              >
                {item}
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </>
  )
}
