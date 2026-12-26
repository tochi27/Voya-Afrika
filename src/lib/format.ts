// Plain formatting helpers: safe to import anywhere (server, client, Payload hooks).

export function formatMoney(amount: number | null | undefined, currency: 'NGN' | 'USD' = 'NGN') {
  if (amount == null) return ''
  return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 ? 2 : 0,
  }).format(amount)
}

export function formatDay(iso: string | null | undefined) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
}

export function formatDayRange(from?: string | null, to?: string | null) {
  if (!from) return 'Dates to be confirmed'
  const a = formatDay(from)
  const b = formatDay(to)
  return b && b !== a ? `${a} – ${b}` : a
}

/** Adds whole days to an ISO date, keeping the time of day. */
export function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * 86_400_000).toISOString()
}
