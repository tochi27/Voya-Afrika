import type { Metadata } from 'next'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { formatDate, postCategoryLabels } from '@/components/home/TravelInspiration'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { param } from '@/lib/listings'
import { getPosts, mediaUrl } from '@/lib/payload'
import { cn } from '@/lib/utils'
import type { Post } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Travel Blog',
  description: 'Destination guides, travel tips and stories from VoyaAfrika.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const categories = Object.entries(postCategoryLabels) as [Post['category'], string][]

export default async function BlogPage({ searchParams }: Props) {
  const sp = await searchParams
  const rawCategory = param(sp.category)
  const category = categories.some(([v]) => v === rawCategory)
    ? (rawCategory as Post['category'])
    : undefined
  const page = Math.max(1, Number(param(sp.page)) || 1)
  const result = await getPosts(category, page)

  const href = (opts: { category?: string; page?: number }) => {
    const qs = new URLSearchParams()
    if (opts.category) qs.set('category', opts.category)
    if (opts.page && opts.page > 1) qs.set('page', String(opts.page))
    const s = qs.toString()
    return s ? `/blog?${s}` : '/blog'
  }

  // The newest post on the first unfiltered page gets a large feature card.
  const showFeature = page === 1 && !category
  const featured = showFeature ? result.docs[0] : undefined
  const rest = showFeature ? result.docs.slice(1) : result.docs

  return (
    <>
      <PageHero
        eyebrow="Travel blog"
        title="Guides, tips and stories"
        intro="Inspiration and practical advice for exploring Africa and the world."
      />

      <section className="container-site py-14">
        <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
          {[['', 'All posts'] as const, ...categories].map(([value, label]) => {
            const active = (value || undefined) === category
            return (
              <Link
                key={value || 'all'}
                href={href({ category: value || undefined })}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-line text-charcoal-soft hover:border-green-600 hover:text-green-600',
                )}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {result.docs.length === 0 && (
          <p className="mt-12 text-charcoal-soft">
            No posts here yet.{' '}
            <Link href="/blog" className="font-semibold text-green-600 underline">
              See all posts
            </Link>
          </p>
        )}

        {featured && <FeaturedPost post={featured} />}

        {rest.length > 0 && (
          <Stagger as="ul" className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <StaggerItem as="li" key={post.id}>
                <PostCard post={post} />
              </StaggerItem>
            ))}
          </Stagger>
        )}

        {result.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
            {result.hasPrevPage && result.prevPage && (
              <Link
                href={href({ category, page: result.prevPage })}
                className="grid size-10 place-items-center rounded-full border border-line hover:border-green-600"
                aria-label="Previous page"
              >
                <ChevronLeft className="size-5" />
              </Link>
            )}
            <span className="px-3 text-sm text-charcoal-soft">
              Page {result.page} of {result.totalPages}
            </span>
            {result.hasNextPage && result.nextPage && (
              <Link
                href={href({ category, page: result.nextPage })}
                className="grid size-10 place-items-center rounded-full border border-line hover:border-green-600"
                aria-label="Next page"
              >
                <ChevronRight className="size-5" />
              </Link>
            )}
          </nav>
        )}
      </section>
    </>
  )
}

function FeaturedPost({ post }: { post: Post }) {
  const img = mediaUrl(post.coverImage, 'hero')
  return (
    <Reveal className="mt-10">
      <Link
        href={`/blog/${post.slug}`}
        className="group grid overflow-hidden rounded-card border border-line bg-white transition duration-300 hover:shadow-xl lg:grid-cols-[1.4fr_1fr]"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-sand lg:aspect-auto lg:min-h-96">
          {img && (
            <Image
              src={img.url}
              alt={img.alt}
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
        </div>
        <div className="flex flex-col justify-center p-8 lg:p-10">
          <p className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wide uppercase">
            <span className="rounded-full bg-orange-50 px-3 py-1 text-orange-700">Latest</span>
            <span className="text-green-600">{postCategoryLabels[post.category]}</span>
            {post.publishedAt && (
              <span className="text-charcoal-soft">{formatDate(post.publishedAt)}</span>
            )}
          </p>
          <h2 className="mt-4 text-2xl transition-colors group-hover:text-green-600 sm:text-3xl">
            {post.title}
          </h2>
          <p className="mt-3 line-clamp-3 text-charcoal-soft">{post.excerpt}</p>
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-green-600">
            Read the guide
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </Reveal>
  )
}

function PostCard({ post }: { post: Post }) {
  const img = mediaUrl(post.coverImage, 'card')
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-sand">
        {img && (
          <Image
            src={img.url}
            alt={img.alt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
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
      <h3 className="mt-2 text-xl transition-colors group-hover:text-green-600">{post.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-charcoal-soft">{post.excerpt}</p>
    </Link>
  )
}
