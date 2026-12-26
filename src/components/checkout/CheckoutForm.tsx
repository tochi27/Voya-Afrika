'use client'

import Link from 'next/link'
import { Lock } from 'lucide-react'
import { useActionState, useState } from 'react'

import { startCheckout, type CheckoutState } from '@/app/(frontend)/actions/checkout'
import {
  Checkbox,
  FormAlert,
  inputClass,
  SubmitButton,
  TextField,
} from '@/components/account/fields'
import { formatDay, formatMoney } from '@/lib/format'

export type CheckoutDeparture = { date: string; seatsLeft: number | null }

export function CheckoutForm({
  kind,
  slug,
  pricePerPerson,
  currency,
  departures,
  minDate,
  maxTravellers,
  prefill,
  testMode,
}: {
  kind: 'tours' | 'vacations'
  slug: string
  pricePerPerson: number
  currency: 'NGN' | 'USD'
  departures: CheckoutDeparture[]
  minDate: string
  maxTravellers: number
  prefill: { name?: string; email?: string; phone?: string }
  testMode: boolean
}) {
  const [state, action] = useActionState<CheckoutState, FormData>(startCheckout, { status: 'idle' })
  const v = state.values ?? {}
  const e = state.fieldErrors ?? {}
  const [travellers, setTravellers] = useState(() => Number(v.travellers) || 1)
  const total = pricePerPerson * travellers

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_22rem]" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="slug" value={slug} />

      <div className="grid gap-8">
        {state.status === 'error' && state.message && (
          <FormAlert tone="error">{state.message}</FormAlert>
        )}

        <fieldset className="rounded-card border border-line bg-white p-6">
          <legend className="px-2 font-heading text-lg font-semibold">1. Your trip</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            {departures.length ? (
              <div className="sm:col-span-2">
                <label htmlFor="a-departure" className="mb-1.5 block text-sm font-medium">
                  Departure date <span className="text-orange-600">*</span>
                </label>
                <select
                  key={v.departure ?? ''}
                  id="a-departure"
                  name="departure"
                  defaultValue={v.departure ?? ''}
                  aria-invalid={Boolean(e.departure)}
                  className={inputClass(e.departure)}
                >
                  <option value="" disabled>
                    Choose a departure…
                  </option>
                  {departures.map((d) => (
                    <option key={d.date} value={d.date} disabled={d.seatsLeft === 0}>
                      {formatDay(d.date)}
                      {d.seatsLeft === 0
                        ? ' (sold out)'
                        : d.seatsLeft !== null && d.seatsLeft <= 5
                          ? ` (${d.seatsLeft} left)`
                          : ''}
                    </option>
                  ))}
                </select>
                {e.departure && <p className="mt-1 text-xs text-orange-700">{e.departure}</p>}
              </div>
            ) : (
              <TextField
                label="Travel date"
                name="date"
                type="date"
                required
                defaultValue={v.date}
                error={e.date}
                hint="Choose the day your trip starts."
                min={minDate}
              />
            )}
            <div>
              <label htmlFor="a-travellers" className="mb-1.5 block text-sm font-medium">
                Travellers <span className="text-orange-600">*</span>
              </label>
              <select
                id="a-travellers"
                name="travellers"
                value={travellers}
                onChange={(ev) => setTravellers(Number(ev.target.value))}
                className={inputClass(e.travellers)}
              >
                {Array.from({ length: maxTravellers }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'traveller' : 'travellers'}
                  </option>
                ))}
              </select>
              {e.travellers && <p className="mt-1 text-xs text-orange-700">{e.travellers}</p>}
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-card border border-line bg-white p-6">
          <legend className="px-2 font-heading text-lg font-semibold">2. Lead traveller</legend>
          <p className="mt-1 text-sm text-charcoal-soft">
            We&apos;ll send your receipt and travel updates to this email.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField
              label="Full name (as on passport)"
              name="name"
              autoComplete="name"
              required
              defaultValue={v.name ?? prefill.name}
              error={e.name}
              className="sm:col-span-2"
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={v.email ?? prefill.email}
              error={e.email}
            />
            <TextField
              label="Phone / WhatsApp"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              defaultValue={v.phone ?? prefill.phone}
              error={e.phone}
              hint="Include your country code, e.g. +234"
            />
          </div>
        </fieldset>

        {travellers > 1 && (
          <fieldset className="rounded-card border border-line bg-white p-6">
            <legend className="px-2 font-heading text-lg font-semibold">3. Other travellers</legend>
            <p className="mt-1 text-sm text-charcoal-soft">
              Full names as they appear on passports.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: travellers - 1 }, (_, i) => i + 1).map((i) => (
                <TextField
                  key={i}
                  label={`Traveller ${i + 1}`}
                  name={`traveller_${i}`}
                  required
                  defaultValue={v[`traveller_${i}`]}
                  error={e[`traveller_${i}`]}
                />
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="rounded-card border border-line bg-white p-6">
          <legend className="px-2 font-heading text-lg font-semibold">
            {travellers > 1 ? '4' : '3'}. Anything we should know?
          </legend>
          <label htmlFor="a-notes" className="sr-only">
            Special requests
          </label>
          <textarea
            id="a-notes"
            name="notes"
            rows={3}
            defaultValue={v.notes}
            placeholder="Dietary needs, accessibility, celebrations, arrival flight… (optional)"
            className={`${inputClass()} mt-2`}
          />
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5">
          <h2 className="text-lg">Price summary</h2>
          <dl className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-charcoal-soft">
                {formatMoney(pricePerPerson, currency)} × {travellers}{' '}
                {travellers === 1 ? 'traveller' : 'travellers'}
              </dt>
              <dd>{formatMoney(total, currency)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3">
              <dt className="font-semibold">Total to pay</dt>
              <dd className="font-heading text-2xl font-bold" aria-live="polite">
                {formatMoney(total, currency)}
              </dd>
            </div>
          </dl>
          <div className="mt-5">
            <Checkbox name="terms" defaultChecked={v.terms === 'on'} error={e.terms}>
              I accept the{' '}
              <Link
                href="/legal/booking-conditions"
                target="_blank"
                className="text-green-600 underline"
              >
                booking conditions
              </Link>{' '}
              and{' '}
              <Link
                href="/legal/refund-and-cancellation"
                target="_blank"
                className="text-green-600 underline"
              >
                refund policy
              </Link>
              .
            </Checkbox>
          </div>
          <SubmitButton className="mt-5 w-full">
            <Lock className="size-4" aria-hidden /> Pay {formatMoney(total, currency)}
          </SubmitButton>
          <p className="mt-3 text-center text-xs text-charcoal-soft">
            You&apos;ll pay securely on Flutterwave by card, bank transfer or USSD. We never see
            your card details.
          </p>
          {testMode && (
            <p className="mt-3 rounded-lg bg-gold-100 px-3 py-2 text-center text-xs font-semibold text-gold-600">
              Test mode: no real money will be taken.
            </p>
          )}
        </div>
      </aside>
    </form>
  )
}
