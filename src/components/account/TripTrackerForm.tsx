'use client'

import { CalendarDays, Search, Users } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useActionState } from 'react'

import { trackTripAction, type TrackState } from '@/app/(frontend)/actions/account'
import { FormAlert, SubmitButton, TextField } from './fields'

const statusLabel: Record<string, string> = {
  pending: 'Pending confirmation',
  confirmed: 'Confirmed',
  completed: 'Completed',
  'cancellation-requested': 'Cancellation requested',
  cancelled: 'Cancelled',
}

const fmt = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(iso),
      )
    : null

export function TripTrackerForm() {
  const [state, action] = useActionState<TrackState, FormData>(trackTripAction, { status: 'idle' })
  const values = state.status === 'error' ? state.values : undefined

  return (
    <div className="grid gap-8">
      <form
        action={action}
        className="grid gap-4 rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        noValidate
      >
        <TextField
          label="Booking reference"
          name="reference"
          required
          defaultValue={values?.reference}
          hint="Starts with VA-, e.g. VA-7K3QH9"
        />
        <TextField
          label="Email used for the booking"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={values?.email}
          hint="So only you can see your trip."
        />
        <SubmitButton className="sm:mb-5">
          <Search className="size-4" aria-hidden /> Track trip
        </SubmitButton>
        {state.status === 'error' && (
          <div className="sm:col-span-3">
            <FormAlert tone="error">{state.message}</FormAlert>
          </div>
        )}
      </form>

      <AnimatePresence mode="wait">
        {state.status === 'found' && (
          <motion.section
            key={state.trip.reference}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-card border border-line bg-white p-6 sm:p-8"
            aria-live="polite"
          >
            <p className="text-xs font-medium tracking-wide text-charcoal-soft uppercase">
              Booking {state.trip.reference}
            </p>
            <h2 className="mt-1 text-2xl">{state.trip.itemTitle}</h2>
            <p className="mt-3 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              {statusLabel[state.trip.status] ?? state.trip.status}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-sm">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4 text-green-600" aria-hidden />
                {fmt(state.trip.travelDate) ?? 'Dates to be confirmed'}
                {state.trip.returnDate && ` – ${fmt(state.trip.returnDate)}`}
              </span>
              {state.trip.travellers ? (
                <span className="flex items-center gap-1.5">
                  <Users className="size-4 text-green-600" aria-hidden />
                  {state.trip.travellers} {state.trip.travellers === 1 ? 'traveller' : 'travellers'}
                </span>
              ) : null}
            </div>

            <h3 className="mt-8 text-lg">Itinerary</h3>
            {state.trip.itinerary?.length ? (
              <ol className="relative mt-4 grid gap-6 border-l-2 border-green-100 pl-6">
                {state.trip.itinerary.map((step, i) => (
                  <li key={step.id ?? i} className="relative">
                    <span
                      aria-hidden
                      className="absolute top-1 -left-[1.95rem] size-3.5 rounded-full border-2 border-white bg-green-600 ring-2 ring-green-100"
                    />
                    {step.date && (
                      <p className="text-xs font-semibold tracking-wide text-orange-600 uppercase">
                        {fmt(step.date)}
                      </p>
                    )}
                    <p className="font-heading font-semibold">{step.title}</p>
                    {step.flightNumber && (
                      <p className="mt-0.5 text-sm text-charcoal-soft">
                        Flight {step.flightNumber}
                      </p>
                    )}
                    {step.details && (
                      <p className="mt-1 text-sm whitespace-pre-line text-charcoal-soft">
                        {step.details}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-charcoal-soft">
                Your detailed itinerary will appear here once our team has confirmed your
                arrangements.
              </p>
            )}

            <p className="mt-8 rounded-xl bg-sky-50 p-4 text-sm text-charcoal-soft">
              Documents and payment details are available in your account.{' '}
              <Link href="/login?next=/account/bookings" className="font-semibold text-green-600">
                Sign in
              </Link>{' '}
              or{' '}
              <Link
                href="/register?next=/account/bookings"
                className="font-semibold text-green-600"
              >
                create an account
              </Link>{' '}
              with the same email.
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
