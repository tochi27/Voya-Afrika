'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
  type FormState,
} from '@/app/(frontend)/actions/account'
import { Checkbox, FormAlert, SubmitButton, TextField } from './fields'

const idle: FormState = { status: 'idle' }

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(loginAction, idle)
  return (
    <form action={action} className="grid gap-4" noValidate>
      {notice && state.status === 'idle' && <FormAlert tone="success">{notice}</FormAlert>}
      {state.status === 'error' && state.message && (
        <FormAlert tone="error">{state.message}</FormAlert>
      )}
      <input type="hidden" name="next" value={next ?? ''} />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        autoFocus
      />
      <div>
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Link
          href="/forgot-password"
          className="mt-2 inline-block text-sm font-medium text-green-600 hover:text-green-700"
        >
          Forgot your password?
        </Link>
      </div>
      <SubmitButton className="mt-2 w-full">Sign in</SubmitButton>
    </form>
  )
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(registerAction, idle)
  const v = state.values ?? {}
  const e = state.fieldErrors ?? {}
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {state.status === 'error' && state.message && (
        <div className="sm:col-span-2">
          <FormAlert tone="error">{state.message}</FormAlert>
        </div>
      )}
      <input type="hidden" name="next" value={next ?? ''} />
      <TextField
        label="First name"
        name="firstName"
        autoComplete="given-name"
        required
        defaultValue={v.firstName}
        error={e.firstName}
      />
      <TextField
        label="Last name"
        name="lastName"
        autoComplete="family-name"
        required
        defaultValue={v.lastName}
        error={e.lastName}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={v.email}
        error={e.email}
        className="sm:col-span-2"
      />
      <TextField
        label="Phone (optional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={v.phone}
        error={e.phone}
        hint="Include your country code, e.g. +234"
        className="sm:col-span-2"
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={e.password}
        hint="At least 8 characters, with a letter and a number."
      />
      <TextField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={e.confirmPassword}
      />
      <div className="grid gap-3 sm:col-span-2">
        <Checkbox name="marketingOptIn" defaultChecked={v.marketingOptIn === 'on'}>
          Send me travel deals and inspiration (you can unsubscribe at any time).
        </Checkbox>
        <Checkbox name="terms" defaultChecked={v.terms === 'on'} error={e.terms}>
          I agree to the{' '}
          <Link href="/legal/terms-and-conditions" className="text-green-600 underline">
            Terms and Conditions
          </Link>{' '}
          and{' '}
          <Link href="/legal/privacy-policy" className="text-green-600 underline">
            Privacy Policy
          </Link>
          .
        </Checkbox>
      </div>
      <SubmitButton className="mt-2 w-full sm:col-span-2">Create account</SubmitButton>
    </form>
  )
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, idle)
  if (state.status === 'success') {
    return (
      <div className="grid gap-4">
        <FormAlert tone="success">{state.message}</FormAlert>
        <p className="text-sm text-charcoal-soft">
          The link expires in one hour. Can&apos;t find it? Check your spam folder.
        </p>
        <Link href="/login" className="btn-secondary w-full">
          Back to sign in
        </Link>
      </div>
    )
  }
  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.status === 'error' && state.message && (
        <FormAlert tone="error">{state.message}</FormAlert>
      )}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        autoFocus
      />
      <SubmitButton className="mt-2 w-full">Send reset link</SubmitButton>
    </form>
  )
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, idle)
  const e = state.fieldErrors ?? {}
  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.status === 'error' && state.message && (
        <FormAlert tone="error">
          {state.message}{' '}
          <Link href="/forgot-password" className="font-semibold underline">
            Request a new link
          </Link>
        </FormAlert>
      )}
      <input type="hidden" name="token" value={token} />
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={e.password}
        hint="At least 8 characters, with a letter and a number."
        autoFocus
      />
      <TextField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={e.confirmPassword}
      />
      <SubmitButton className="mt-2 w-full">Set new password</SubmitButton>
    </form>
  )
}
