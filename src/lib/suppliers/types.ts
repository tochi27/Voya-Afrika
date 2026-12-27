/**
 * The one shape every supplier connection follows, so a flight or hotel provider can be added or
 * swapped without touching the pages that use it. Payments follow the same idea in
 * `src/lib/flutterwave.ts`.
 *
 * A supplier connection can:
 * - build a referral link (affiliate programmes such as Travelpayouts, Viator, Booking.com), and/or
 * - search live offers (an API integration, once a provider grants access).
 * Booking with the supplier stays with the team ("manual") until a provider supports it.
 */

export type SupplierService = 'flights' | 'hotels' | 'tours' | 'vacations' | 'transfers' | 'visa'

/** What a customer asked for, in provider-neutral terms. Every field is optional. */
export type TripQuery = {
  service: SupplierService
  origin?: string
  destination?: string
  /** YYYY-MM-DD */
  startDate?: string
  /** YYYY-MM-DD */
  endDate?: string
  travellers?: number
}

/** A live offer from a supplier. Prices come from the supplier, never from VoyaAfrika. */
export type SupplierOffer = {
  supplierId: string
  title: string
  price: { amount: number; currency: string }
  /** Where the customer completes the booking (always shown with the partner notice). */
  bookingUrl?: string
  /** The supplier's own reference for this offer. */
  externalId: string
}

/** The partner record fields a connection needs (a subset of the Partners collection). */
export type PartnerConfig = {
  name: string
  website?: string | null
  linkTemplate?: string | null
}

export interface SupplierAdapter {
  /** Stored on the partner record as `integration`. */
  id: string
  label: string
  /** Builds the outgoing link for a referral. Null when this connection cannot refer customers. */
  referralUrl(
    partner: PartnerConfig,
    ctx: { offeringUrl?: string | null; query?: TripQuery },
  ): string | null
  /** Live search. Left undefined until the provider grants API access. */
  search?(partner: PartnerConfig, query: TripQuery): Promise<SupplierOffer[]>
}
