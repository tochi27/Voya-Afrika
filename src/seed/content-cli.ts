/**
 * Adds the starter About page, FAQs and legal pages without touching anything else.
 *   pnpm seed:content
 * Only fills what is missing, so edits made in the admin are kept.
 */
import { getPayload } from 'payload'

import config from '@payload-config'

import { seedSiteContent } from './content'

try {
  const payload = await getPayload({ config })
  await seedSiteContent(payload)
  process.exit(0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
