'use client'

import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useFormStatus } from 'react-dom'

import { cn } from '@/lib/utils'

export const inputClass = (error?: string) =>
  cn(
    'w-full rounded-xl border bg-white px-4 py-3 text-sm transition-[border-color,box-shadow] outline-none focus:border-sky-400 focus:shadow-[0_0_0_4px_var(--color-sky-50)]',
    error ? 'border-orange-500' : 'border-line',
  )

export function TextField({
  label,
  name,
  type = 'text',
  required,
  error,
  autoComplete,
  defaultValue,
  hint,
  className,
  autoFocus,
  min,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  error?: string
  autoComplete?: string
  defaultValue?: string
  hint?: string
  className?: string
  autoFocus?: boolean
  min?: string
}) {
  const [reveal, setReveal] = useState(false)
  const id = `a-${name}`
  const isPassword = type === 'password'
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ')

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-charcoal">
        {label}
        {required && <span className="text-orange-600"> *</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && reveal ? 'text' : type}
          required={required}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          min={min}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={cn(inputClass(error), isPassword && 'pr-12')}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-charcoal-soft hover:text-charcoal"
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-charcoal-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-orange-700">
          {error}
        </p>
      )}
    </div>
  )
}

export function Checkbox({
  name,
  children,
  defaultChecked,
  error,
}: {
  name: string
  children: React.ReactNode
  defaultChecked?: boolean
  error?: string
}) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm text-charcoal">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          aria-invalid={Boolean(error)}
          className="mt-0.5 size-4 shrink-0 accent-green-600"
        />
        <span>{children}</span>
      </label>
      {error && <p className="mt-1 ml-7 text-xs text-orange-700">{error}</p>}
    </div>
  )
}

export function FormAlert({
  tone,
  children,
}: {
  tone: 'error' | 'success'
  children: React.ReactNode
}) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-xl px-4 py-3 text-sm',
        tone === 'error' ? 'bg-orange-50 text-orange-700' : 'bg-green-50 text-green-700',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

export function SubmitButton({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn('btn-primary disabled:opacity-70', className)}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
