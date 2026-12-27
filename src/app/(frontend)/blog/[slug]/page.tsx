import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { ArrowLeft } from 'lucide-react'
import { cache } from 'react'

import { formatDate, postCategoryLabels } from '@/components/home/TravelInspiration'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { PhotoCredit } from '@/components/media/PhotoCredit'
import { getPayloadClient, mediaCredit, mediaUrl } from '@/lib/payload'

export const revalidate = 60

const getPost = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  // Unreviewed sample articles stay out of search engines (brief §3: reviewed articles only).
  return {
    title: post.title,
    description: post.excerpt,
    ...(post.sample ? { robots: { index: false } } : {}),
  }
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug)
  if (!post) notFound()
  const cover = mediaUrl(post.coverImage, 'hero')

  return (
    <article className="pb-20">
      <Stagger immediate className="container-site max-w-3xl pt-14 pb-10">
        <StaggerItem>
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-green-600"
          >
            <ArrowLeft
              className="size-4 transition-transform group-hover:-translate-x-1"
              aria-hidden
            />
            Travel blog
          </Link>
        </StaggerItem>
        {post.sample && (
          <StaggerItem
            as="p"
            className="mt-6 rounded-xl border border-gold-400/50 bg-gold-100 px-4 py-2 text-xs text-charcoal"
          >
            Sample article for the website preview. It has not been reviewed yet.
          </StaggerItem>
        )}
        <StaggerItem as="p" className="eyebrow mt-8">
          {postCategoryLabels[post.category]}
          {post.publishedAt && <> · {formatDate(post.publishedAt)}</>}
        </StaggerItem>
        <StaggerItem as="h1" className="mt-3 text-4xl sm:text-5xl">
          {post.title}
        </StaggerItem>
        <StaggerItem as="p" className="mt-5 text-lg text-charcoal-soft">
          {post.excerpt}
        </StaggerItem>
      </Stagger>

      {cover && (
        <Reveal className="container-site">
          <div className="relative aspect-[21/9] overflow-hidden rounded-card">
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <PhotoCredit
              credit={mediaCredit(post.coverImage)}
              className="absolute right-3 bottom-3"
            />
          </div>
        </Reveal>
      )}

      <Reveal className="prose-voya container-site mt-12 max-w-3xl">
        <RichText data={post.content} />
      </Reveal>
    </article>
  )
}
