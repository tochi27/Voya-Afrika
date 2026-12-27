type Tone = 'green' | 'orange' | 'sky' | 'gold' | 'red' | 'grey'

const tones: Record<string, Tone> = {
  // Enquiries
  new: 'orange',
  'in-progress': 'sky',
  quoted: 'gold',
  converted: 'green',
  closed: 'grey',
  // Bookings
  pending: 'orange',
  confirmed: 'green',
  completed: 'sky',
  'cancellation-requested': 'red',
  cancelled: 'grey',
  // Payments
  unpaid: 'grey',
  deposit: 'gold',
  paid: 'green',
  failed: 'red',
  'refund-pending': 'orange',
  refunded: 'grey',
  // Partners
  onboarding: 'sky',
  active: 'green',
  paused: 'orange',
  ended: 'grey',
  // Supplier status on bookings
  'not-sent': 'grey',
  requested: 'sky',
  declined: 'red',
}

const labels: Record<string, string> = {
  'in-progress': 'In progress',
  converted: 'Converted',
  'cancellation-requested': 'Cancel requested',
  deposit: 'Deposit paid',
  'refund-pending': 'Refund pending',
  'not-sent': 'Not sent',
}

export function statusLabel(value: string) {
  return labels[value] ?? value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, ' ')
}

/** Coloured status pill for enquiries, bookings and payments in the admin. */
export function StatusBadge({ value }: { value: string | null | undefined }) {
  if (!value) return <span className="va-badge va-badge--grey">—</span>
  return (
    <span className={`va-badge va-badge--${tones[value] ?? 'grey'}`}>{statusLabel(value)}</span>
  )
}
