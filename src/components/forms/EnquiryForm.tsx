'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useActionState, useEffect, useRef, useState } from 'react'
import { AlertCircle, Loader2, Send } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { submitEnquiry } from '@/app/(frontend)/actions/enquiry'
import { easeOut } from '@/components/motion'
import type { EnquiryState, EnquiryType, ExtraField } from '@/lib/enquiry-schema'
import { cn } from '@/lib/utils'

type Props = {
  type: EnquiryType
  extraFields?: ExtraField[]
  related?: { collection: 'tours' | 'vacations'; id: number }
  messageLabel?: string
  messagePlaceholder?: string
  submitLabel?: string
  className?: string
}

const initial: EnquiryState = { status: 'idle' }

export function EnquiryForm({
  type,
  extraFields = [],
  related,
  messageLabel = 'Message',
  messagePlaceholder = 'Tell us about your plans, dates and any special requests…',
  submitLabel = 'Send enquiry',
  className,
}: Props) {
  const [state, action, pending] = useActionState(submitEnquiry, initial)
  // Re-mounting the form (via key) resets it after "send another".
  const [formKey, setFormKey] = useState(0)
  const [dismissedKey, setDismissedKey] = useState(-1)
  const showSuccess = state.status === 'success' && dismissedKey !== formKey

  return (
    <div className={cn('relative', className)}>
      <AnimatePresence mode="wait" initial={false}>
        {showSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: easeOut }}
            className="rounded-card bg-green-50 px-6 py-10 text-center"
            role="status"
          >
            <svg viewBox="0 0 52 52" className="mx-auto size-16" aria-hidden>
              <motion.circle
                cx="26"
                cy="26"
                r="24"
                fill="none"
                stroke="var(--color-green-600)"
                strokeWidth="3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
              <motion.path
                d="M15 27l7 7 15-16"
                fill="none"
                stroke="var(--color-green-600)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4, delay: 0.5, ease: 'easeOut' }}
              />
            </svg>
            <h3 className="mt-4 text-xl">Thank you — we&apos;ve received your enquiry</h3>
            <p className="mt-2 text-sm text-charcoal-soft">
              Your reference is{' '}
              <strong className="text-charcoal">
                {state.status === 'success' ? state.reference : ''}
              </strong>
              . A member of our team will get back to you shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setDismissedKey(formKey + 1)
                setFormKey((k) => k + 1)
              }}
              className="mt-6 text-sm font-semibold text-green-600 hover:text-green-700"
            >
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`form-${formKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <FormBody
              action={action}
              pending={pending}
              state={formKey === dismissedKey ? initial : state}
              type={type}
              extraFields={extraFields}
              related={related}
              messageLabel={messageLabel}
              messagePlaceholder={messagePlaceholder}
              submitLabel={submitLabel}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FormBody({
  action,
  pending,
  state,
  type,
  extraFields,
  related,
  messageLabel,
  messagePlaceholder,
  submitLabel,
}: Required<Omit<Props, 'className' | 'related'>> & {
  related?: Props['related']
  action: (fd: FormData) => void
  pending: boolean
  state: EnquiryState
}) {
  const pathname = usePathname()
  // Kept in memory (not a form field) so React's post-submit form reset can't clear it.
  // Set after hydration, not during render, so server and client HTML match.
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])
  const submit = (fd: FormData) => {
    fd.set('_t', String(startedAt.current))
    action(fd)
  }

  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const values = state.status === 'error' ? (state.values ?? {}) : {}

  return (
    <form action={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="_page" value={pathname} />
      <input type="hidden" name="_fields" value={JSON.stringify(extraFields)} />
      {related && (
        <>
          <input type="hidden" name="relatedCollection" value={related.collection} />
          <input type="hidden" name="relatedId" value={related.id} />
        </>
      )}
      {/* Honeypot — hidden from people, tempting for bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field
        label="Full name"
        name="name"
        required
        error={errors.name}
        defaultValue={values.name}
        autoComplete="name"
      />
      <Field
        label="Email"
        name="email"
        type="email"
        required
        error={errors.email}
        defaultValue={values.email}
        autoComplete="email"
      />
      <Field
        label="Phone / WhatsApp"
        name="phone"
        type="tel"
        error={errors.phone}
        defaultValue={values.phone}
        autoComplete="tel"
        placeholder="+234…"
      />

      {extraFields.map((f) => (
        <Field
          key={f.name}
          label={f.label}
          name={`x_${f.name}`}
          type={f.type}
          required={f.required}
          options={f.options}
          placeholder={f.placeholder}
          min={f.min}
          error={errors[`x_${f.name}`]}
          defaultValue={values[`x_${f.name}`]}
          wide={!f.half}
        />
      ))}

      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium text-charcoal">{messageLabel}</span>
        <textarea
          name="message"
          rows={4}
          maxLength={3000}
          defaultValue={values.message}
          placeholder={messagePlaceholder}
          className="w-full rounded-xl border border-line px-4 py-3 text-sm transition-[border-color,box-shadow] outline-none focus:border-sky-400 focus:shadow-[0_0_0_4px_var(--color-sky-50)]"
        />
      </label>

      <AnimatePresence>
        {state.status === 'error' && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 text-sm text-orange-700 sm:col-span-2"
            role="alert"
          >
            <AlertCircle className="size-4 shrink-0" aria-hidden />
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-charcoal-soft">
          By sending this form you agree to our{' '}
          <Link href="/legal/privacy-policy" className="text-green-600 underline">
            Privacy Policy
          </Link>
          .
        </p>
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-70">
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Send className="size-4" aria-hidden />
          )}
          {pending ? 'Sending…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  type = 'text',
  required,
  error,
  options,
  placeholder,
  min,
  autoComplete,
  defaultValue,
  wide = false,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  error?: string
  options?: string[]
  placeholder?: string
  min?: number
  autoComplete?: string
  defaultValue?: string
  wide?: boolean
}) {
  const id = `f-${name}`
  const base = cn(
    'w-full rounded-xl border px-4 py-3 text-sm transition-[border-color,box-shadow] outline-none focus:border-sky-400 focus:shadow-[0_0_0_4px_var(--color-sky-50)]',
    error ? 'border-orange-500' : 'border-line',
  )
  return (
    <div className={cn(wide && 'sm:col-span-2')}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-charcoal">
        {label}
        {required && <span className="text-orange-600"> *</span>}
      </label>
      {type === 'select' ? (
        <select
          // React doesn't re-apply a <select>'s defaultValue after a form reset,
          // so re-mount it with the submitted value to keep the visitor's choice.
          key={defaultValue ?? ''}
          id={id}
          name={name}
          required={required}
          defaultValue={defaultValue ?? ''}
          className={cn(base, 'bg-white')}
        >
          <option value="" disabled>
            Select…
          </option>
          {options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          min={min}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={base}
        />
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-orange-700">
          {error}
        </p>
      )}
    </div>
  )
}
