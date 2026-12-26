import Image from 'next/image'
import Link from 'next/link'

import { Stagger, StaggerItem } from '@/components/motion'
import { mediaUrl } from '@/lib/payload'
import type { Post } from '@/payload-types'

import { SectionHeading } from './SectionHeading'

export const postCategoryLabels: Record<Post['category'], string> = {
  guide: 'Destination guide',
  tips: 'Travel tips',
  stories: 'Stories',
  news: 'News',
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return null
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

export function TravelInspiration({ posts }: { posts: Post[] }) {
  if (!posts.length) return null

  return (
    <section className="container-site py-24">
      <SectionHeading
        eyebrow="Travel inspiration"
        title="Guides, tips and stories for your next trip"
        link={{ href: '/blog', label: 'Visit the travel blog' }}
      />
      <Stagger as="ul" className="mt-12 grid gap-8 md:grid-cols-3">
        {posts.map((post) => {
          const img = mediaUrl(post.coverImage, 'card')
          return (
            <StaggerItem as="li" key={post.id}>
              <Link href={`/blog/${post.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-sand">
                  {img && (
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                  <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700">
                    {postCategoryLabels[post.category]}
                  </span>
                </div>
                {post.publishedAt && (
                  <p className="mt-5 text-xs font-medium tracking-wide text-charcoal-soft uppercase">
                    {formatDate(post.publishedAt)}
                  </p>
                )}
                <h3 className="mt-2 text-xl transition-colors group-hover:text-green-600">
                  <span className="bg-gradient-to-r from-green-600 to-green-600 bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
                    {post.title}
                  </span>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-charcoal-soft">{post.excerpt}</p>
              </Link>
            </StaggerItem>
          )
        })}
      </Stagger>
    </section>
  )
}
