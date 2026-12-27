import type { Partner } from '@/payload-types'

/** The partner's deposit, payment and cancellation terms, as agreed with VoyaAfrika. */
export function PartnerTerms({ partner, className }: { partner: Partner; className?: string }) {
  const rows = [
    { label: 'Deposit', value: partner.terms?.deposit },
    { label: 'Payment', value: partner.terms?.payment },
    { label: 'Cancellation', value: partner.terms?.cancellation },
  ].filter((r): r is { label: string; value: string } => Boolean(r.value?.trim()))
  if (!rows.length) return null
  return (
    <dl className={className}>
      {rows.map(({ label, value }) => (
        <div key={label} className="py-2 first:pt-0 last:pb-0">
          <dt className="text-xs font-semibold tracking-wide text-charcoal-soft uppercase">
            {label}
          </dt>
          <dd className="mt-0.5 text-sm whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
