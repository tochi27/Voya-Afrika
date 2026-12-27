import type { PartnerConfig, SupplierAdapter, TripQuery } from './types'

const isHttpUrl = (v: string | null | undefined): v is string => {
  if (!v) return false
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Fills {placeholders} in a partner link from the customer's query, e.g.
 * https://partner.example/search?to={destination}&date={startDate}. Unknown ones are emptied.
 */
export function fillTemplate(template: string, query: TripQuery | undefined) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = query?.[key as keyof TripQuery]
    return value == null ? '' : encodeURIComponent(String(value))
  })
}

/** The team books with the partner by hand: customers are never sent away. */
const manual: SupplierAdapter = {
  id: 'manual',
  label: 'Manual (the team books with the partner)',
  referralUrl: () => null,
}

/** Affiliate programmes: the customer is sent to the partner after VoyaAfrika's notice page. */
const link: SupplierAdapter = {
  id: 'link',
  label: 'Referral link (affiliate)',
  referralUrl(partner: PartnerConfig, { offeringUrl, query }) {
    if (isHttpUrl(offeringUrl)) return offeringUrl
    if (partner.linkTemplate) {
      const url = fillTemplate(partner.linkTemplate, query)
      if (isHttpUrl(url)) return url
    }
    return isHttpUrl(partner.website) ? partner.website : null
  },
}

// Add API connections here (for example Travelpayouts flight search) once accounts are approved.
export const SUPPLIER_ADAPTERS: readonly SupplierAdapter[] = [manual, link]

export function getSupplierAdapter(id: string | null | undefined): SupplierAdapter {
  return SUPPLIER_ADAPTERS.find((a) => a.id === id) ?? manual
}
