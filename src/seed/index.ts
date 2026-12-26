/**
 * Seeds SAMPLE content so the homepage can be previewed.
 * All text, prices and images here are placeholders to be replaced by the VoyaAfrika team.
 *
 *   pnpm seed          # adds sample content if none exists
 *   pnpm seed:reset    # removes previously seeded sample content, then re-seeds
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getPayload, type Payload } from 'payload'

import config from '@payload-config'

import { slugify } from '@/fields/slug'

import { placeholderImage } from './placeholder'

const PLACEHOLDER_CREDIT = 'VoyaAfrika placeholder — replace with licensed photography'
const reset = process.env.SEED_RESET === '1' || process.argv.includes('--reset')

/** Minimal Lexical rich-text document from paragraphs ("## " prefix = heading). */
function richText(blocks: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: blocks.map((text) => {
        const isHeading = text.startsWith('## ')
        const content = [
          {
            type: 'text',
            text: isHeading ? text.slice(3) : text,
            format: 0,
            style: '',
            mode: 'normal',
            detail: 0,
            version: 1,
          },
        ]
        return isHeading
          ? {
              type: 'heading',
              tag: 'h2',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              children: content,
            }
          : {
              type: 'paragraph',
              format: '',
              indent: 0,
              version: 1,
              direction: 'ltr',
              textFormat: 0,
              children: content,
            }
      }),
    },
  }
}

let imageSeed = 0
// Unique per run so cached optimised images are never reused after a re-seed.
const runId = Date.now().toString(36)
const SEED_PREFIX = 'seed-'

/** Licensed photos (Wikimedia Commons) bundled in ./images with their attribution. */
const imagesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'images')
type Credit = {
  file: string
  alt: string
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
}
const photos: Record<string, Credit> = JSON.parse(
  fs.readFileSync(path.join(imagesDir, 'credits.json'), 'utf8'),
)
const uploaded = new Map<string, number>()

/**
 * Returns a media id: the bundled licensed photo for `photoKey` when we have one,
 * otherwise a clearly-labelled placeholder.
 */
async function image(payload: Payload, alt: string, photoKey?: keyof typeof photos) {
  const photo = photoKey ? photos[photoKey] : undefined
  if (photo) {
    const cached = uploaded.get(photoKey!)
    if (cached) return cached
    const data = fs.readFileSync(path.join(imagesDir, photo.file))
    const doc = await payload.create({
      collection: 'media',
      data: {
        alt: photo.alt,
        credit: photo.author,
        license: photo.license,
        licenseUrl: photo.licenseUrl,
        sourceUrl: photo.sourceUrl,
      },
      file: {
        data,
        mimetype: 'image/jpeg',
        name: `${SEED_PREFIX}${photoKey}-${runId}.jpg`,
        size: data.length,
      },
    })
    uploaded.set(photoKey!, doc.id)
    return doc.id
  }

  const data = await placeholderImage(imageSeed++)
  const doc = await payload.create({
    collection: 'media',
    data: { alt, credit: PLACEHOLDER_CREDIT },
    file: {
      data,
      mimetype: 'image/jpeg',
      name: `${SEED_PREFIX}placeholder-${runId}-${imageSeed}.jpg`,
      size: data.length,
    },
  })
  return doc.id
}

const destinations = [
  {
    name: 'Zanzibar',
    photo: 'zanzibar-beach',
    country: 'Tanzania',
    region: 'indian-ocean',
    summary: 'Turquoise water, white-sand beaches and the historic lanes of Stone Town.',
    lat: -6.165,
    lng: 39.199,
  },
  {
    name: 'Cape Town',
    photo: 'cape-town-bo-kaap',
    country: 'South Africa',
    region: 'southern-africa',
    summary: 'Table Mountain views, nearby winelands and dramatic coastal drives.',
    lat: -33.925,
    lng: 18.424,
  },
  {
    name: 'Maasai Mara',
    photo: 'maasai-mara-giraffes',
    country: 'Kenya',
    region: 'east-africa',
    summary: 'Big-cat country and a front-row seat to the Great Migration.',
    lat: -1.406,
    lng: 35.009,
  },
  {
    name: 'Marrakech',
    photo: 'marrakech-koutoubia',
    country: 'Morocco',
    region: 'north-africa',
    summary: 'Bustling souks, peaceful riads and the gateway to the Atlas Mountains.',
    lat: 31.629,
    lng: -7.981,
  },
  {
    name: 'Accra',
    photo: 'accra-independence-square',
    country: 'Ghana',
    region: 'west-africa',
    summary: 'Vibrant culture, coastal forts and a thriving food and music scene.',
    lat: 5.603,
    lng: -0.187,
  },
  {
    name: 'Victoria Falls',
    photo: 'victoria-falls',
    country: 'Zimbabwe & Zambia',
    region: 'southern-africa',
    summary: "One of the world's great waterfalls, with adventure on tap.",
    lat: -17.925,
    lng: 25.858,
  },
  {
    name: 'Dubai',
    photo: 'dubai-madinat-jumeirah',
    country: 'United Arab Emirates',
    region: 'international',
    summary: 'Futuristic skylines, desert adventures and world-class shopping.',
    lat: 25.204,
    lng: 55.27,
  },
  {
    name: 'London',
    photo: 'london-skyline',
    country: 'United Kingdom',
    region: 'international',
    summary: 'Royal history, world-famous museums and buzzing neighbourhoods.',
    lat: 51.507,
    lng: -0.128,
  },
] as const

const SAMPLE_TOURS = [
  'Maasai Mara Big Five Safari',
  'Marrakech & Atlas Mountains Cultural Journey',
  'Victoria Falls Adventure Weekend',
] as const
const SAMPLE_VACATIONS = ['Zanzibar Beach Escape', 'Cape Town Luxury Getaway'] as const
const SAMPLE_POSTS = [
  'Planning your first African safari: a practical guide',
  '10 smart packing tips for long-haul travel',
  'Zanzibar beyond the beach: Stone Town, spice farms and more',
] as const

async function seed() {
  const payload = await getPayload({ config })

  if (reset) {
    payload.logger.info('Removing previously seeded sample content…')
    // Only the exact sample items below are removed; real content is never touched.
    const sample = {
      tours: SAMPLE_TOURS,
      vacations: SAMPLE_VACATIONS,
      posts: SAMPLE_POSTS,
      destinations: destinations.map((d) => d.name),
    }
    for (const [collection, titles] of Object.entries(sample) as [
      keyof typeof sample,
      readonly string[],
    ][]) {
      await payload.delete({
        collection,
        where: { slug: { in: titles.map(slugify) } },
        overrideAccess: true,
      })
    }
    await payload.delete({
      collection: 'media',
      where: {
        or: [{ credit: { equals: PLACEHOLDER_CREDIT } }, { filename: { like: SEED_PREFIX } }],
      },
    })
  } else {
    const { totalDocs } = await payload.count({ collection: 'destinations' })
    if (totalDocs > 0) {
      payload.logger.info(
        'Destinations already exist — skipping. Use `pnpm seed:reset` to re-seed.',
      )
      process.exit(0)
    }
  }

  // Destinations
  const destIds: Record<string, number> = {}
  for (const d of destinations) {
    const doc = await payload.create({
      collection: 'destinations',
      data: {
        name: d.name,
        country: d.country,
        region: d.region,
        summary: d.summary,
        featured: true,
        heroImage: await image(
          payload,
          `${d.name}, ${d.country}`,
          'photo' in d ? d.photo : undefined,
        ),
        location: { lat: d.lat, lng: d.lng },
        _status: 'published',
      },
    })
    destIds[d.name] = doc.id
  }
  payload.logger.info(`Created ${destinations.length} destinations`)

  // Tours
  const tours = [
    {
      title: 'Maasai Mara Big Five Safari',
      photo: 'maasai-mara-elephant',
      destination: 'Maasai Mara',
      categories: ['safari'] as const,
      durationDays: 4,
      priceFrom: 1450,
      summary:
        'Game drives at sunrise and sunset in search of lions, elephants, leopards, buffalo and rhino.',
      itinerary: [
        {
          day: 1,
          title: 'Arrival in Nairobi',
          description: 'Airport meet-and-greet and transfer to your hotel.',
        },
        {
          day: 2,
          title: 'Into the Mara',
          description: 'Fly or drive to the reserve, with an afternoon game drive.',
        },
        {
          day: 3,
          title: 'Full day on safari',
          description: 'Morning and evening game drives with an optional Maasai village visit.',
        },
        {
          day: 4,
          title: 'Return to Nairobi',
          description: 'Final sunrise drive before returning for your onward flight.',
        },
      ],
      inclusions: ['Accommodation', 'Daily game drives', 'Park fees', 'Most meals'],
      exclusions: ['International flights', 'Visa fees', 'Travel insurance', 'Tips'],
    },
    {
      title: 'Marrakech & Atlas Mountains Cultural Journey',
      destination: 'Marrakech',
      photo: 'high-atlas',
      categories: ['culture'] as const,
      durationDays: 5,
      priceFrom: 980,
      summary:
        "Explore the medina's souks and palaces, then head into the High Atlas to meet Berber communities.",
      itinerary: [
        {
          day: 1,
          title: 'Welcome to Marrakech',
          description: 'Check in to a traditional riad and enjoy an evening in Jemaa el-Fna.',
        },
        {
          day: 2,
          title: 'Medina discovery',
          description: 'Guided walk through the souks, palaces and gardens.',
        },
        {
          day: 3,
          title: 'Atlas Mountains',
          description: 'Drive into the mountains for village visits and a home-cooked lunch.',
        },
        {
          day: 4,
          title: 'At leisure',
          description: 'Optional hammam, cooking class or desert excursion.',
        },
        { day: 5, title: 'Departure', description: 'Transfer to the airport.' },
      ],
      inclusions: ['Riad accommodation', 'Guided tours', 'Breakfast daily', 'Airport transfers'],
      exclusions: ['Flights', 'Lunches and dinners unless stated', 'Optional activities'],
    },
    {
      title: 'Victoria Falls Adventure Weekend',
      destination: 'Victoria Falls',
      photo: 'victoria-falls',
      categories: ['adventure'] as const,
      durationDays: 3,
      priceFrom: 720,
      summary:
        'Feel the spray of the falls, cruise the Zambezi at sunset and choose your own adrenaline activity.',
      itinerary: [
        {
          day: 1,
          title: 'Arrival & sunset cruise',
          description: 'Transfer to your lodge, then an evening cruise on the Zambezi.',
        },
        {
          day: 2,
          title: 'The Falls',
          description:
            'Guided tour of the falls with time for rafting, a gorge swing or a scenic flight.',
        },
        { day: 3, title: 'Departure', description: 'Morning at leisure before your transfer.' },
      ],
      inclusions: ['Lodge accommodation', 'Guided falls tour', 'Sunset cruise', 'Transfers'],
      exclusions: ['Flights', 'Adventure activities', 'Park entry fees', 'Visa fees'],
    },
  ]

  for (const t of tours) {
    await payload.create({
      collection: 'tours',
      data: {
        title: t.title,
        destination: destIds[t.destination],
        categories: [...t.categories],
        summary: t.summary,
        description: richText([
          t.summary,
          'This is sample content. The VoyaAfrika team will replace it with the final itinerary, pricing and photography.',
        ]),
        heroImage: await image(payload, t.title, 'photo' in t ? t.photo : undefined),
        durationDays: t.durationDays,
        itinerary: t.itinerary,
        inclusions: t.inclusions.map((item) => ({ item })),
        exclusions: t.exclusions.map((item) => ({ item })),
        priceFrom: t.priceFrom,
        currency: 'USD',
        bookingMode: 'enquiry',
        featured: true,
        _status: 'published',
      },
    })
  }

  // Vacations
  const vacations = [
    {
      title: 'Zanzibar Beach Escape',
      photo: 'zanzibar-nungwi',
      destination: 'Zanzibar',
      packageTypes: ['beach', 'honeymoon'] as const,
      durationDays: 6,
      priceFrom: 1250,
      summary:
        'Sun, sea and spice: beachfront stays, a Stone Town walking tour and a dhow cruise at sunset.',
    },
    {
      title: 'Cape Town Luxury Getaway',
      destination: 'Cape Town',
      photo: 'cape-town-facade',
      packageTypes: ['luxury'] as const,
      durationDays: 7,
      priceFrom: 2400,
      summary:
        'Five-star stays, private winelands tastings and a scenic drive along the Cape Peninsula.',
    },
  ]

  for (const v of vacations) {
    await payload.create({
      collection: 'vacations',
      data: {
        title: v.title,
        destination: destIds[v.destination],
        packageTypes: [...v.packageTypes],
        summary: v.summary,
        description: richText([
          v.summary,
          'This is sample content. The VoyaAfrika team will replace it with the final itinerary, pricing and photography.',
        ]),
        heroImage: await image(payload, v.title, 'photo' in v ? v.photo : undefined),
        durationDays: v.durationDays,
        priceFrom: v.priceFrom,
        currency: 'USD',
        bookingMode: 'enquiry',
        featured: true,
        _status: 'published',
      },
    })
  }
  payload.logger.info(`Created ${tours.length} tours and ${vacations.length} vacation packages`)

  // Blog posts
  const posts = [
    {
      title: 'Planning your first African safari: a practical guide',
      photo: 'serengeti-sunrise',
      category: 'guide' as const,
      publishedAt: '2026-12-18T09:00:00.000Z',
      excerpt:
        'When to go, what to pack and how to choose between East and Southern Africa for your first safari.',
      content: [
        'A first safari is one of the most memorable trips you can take. A little planning goes a long way.',
        '## Choose the right season',
        'Dry seasons usually offer the easiest wildlife viewing, as animals gather around water sources and vegetation is thinner.',
        '## Pack light and neutral',
        'Soft bags, neutral-coloured layers, a warm jacket for early mornings, sunscreen and a good pair of binoculars are the essentials.',
      ],
    },
    {
      title: '10 smart packing tips for long-haul travel',
      photo: 'sossusvlei',
      category: 'tips' as const,
      publishedAt: '2026-12-10T09:00:00.000Z',
      excerpt:
        'Travel lighter and arrive fresher with these simple habits for long flights and multi-stop trips.',
      content: [
        'Long-haul trips are easier when your bag works for you.',
        '## Keep essentials in your carry-on',
        'Travel documents, medication, chargers and a change of clothes should always stay with you.',
      ],
    },
    {
      title: 'Zanzibar beyond the beach: Stone Town, spice farms and more',
      photo: 'stone-town-seafront',
      category: 'guide' as const,
      publishedAt: '2026-12-02T09:00:00.000Z',
      excerpt:
        "Zanzibar is famous for its beaches, but the island's history, food and culture deserve just as much of your time.",
      content: [
        "Zanzibar's beaches are world-class, but there is far more to discover.",
        '## Wander Stone Town',
        'Its narrow lanes, carved doors and markets reflect centuries of trade across the Indian Ocean.',
      ],
    },
  ]

  for (const p of posts) {
    await payload.create({
      collection: 'posts',
      data: {
        title: p.title,
        category: p.category,
        publishedAt: p.publishedAt,
        excerpt: p.excerpt,
        coverImage: await image(payload, p.title, 'photo' in p ? p.photo : undefined),
        content: richText(p.content),
        _status: 'published',
      },
    })
  }
  payload.logger.info(`Created ${posts.length} blog posts`)
  payload.logger.info(
    'Sample content seeded. Testimonials are intentionally left empty (genuine reviews only).',
  )
  process.exit(0)
}

// `payload run` exits once the module has loaded, so the seed must be awaited at top level.
try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
