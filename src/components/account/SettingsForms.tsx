'use client'

import { useActionState } from 'react'

import {
  changePasswordAction,
  updateProfileAction,
  type FormState,
} from '@/app/(frontend)/actions/account'
import { Checkbox, FormAlert, SubmitButton, TextField } from './fields'

const idle: FormState = { status: 'idle' }

export type ProfileDefaults = {
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  country?: string | null
  marketingOptIn?: boolean | null
}

export function ProfileForm({ profile }: { profile: ProfileDefaults }) {
  const [state, action] = useActionState(updateProfileAction, idle)
  // After a submit, show what was sent (React resets the form); before that, the saved profile.
  const v = state.values
  const e = state.fieldErrors ?? {}
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {state.message && (
        <div className="sm:col-span-2">
          <FormAlert tone={state.status === 'success' ? 'success' : 'error'}>
            {state.message}
          </FormAlert>
        </div>
      )}
      <TextField
        label="First name"
        name="firstName"
        autoComplete="given-name"
        required
        defaultValue={v?.firstName ?? profile.firstName}
        error={e.firstName}
      />
      <TextField
        label="Last name"
        name="lastName"
        autoComplete="family-name"
        required
        defaultValue={v?.lastName ?? profile.lastName}
        error={e.lastName}
      />
      <div className="sm:col-span-2">
        <p className="mb-1.5 text-sm font-medium text-charcoal">Email</p>
        <p className="rounded-xl border border-line bg-sand/50 px-4 py-3 text-sm text-charcoal-soft">
          {profile.email}
        </p>
        <p className="mt-1 text-xs text-charcoal-soft">
          To change your email, please contact our support team.
        </p>
      </div>
      <TextField
        label="Phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={v?.phone ?? profile.phone ?? ''}
        error={e.phone}
      />
      <TextField
        label="Country of residence"
        name="country"
        autoComplete="country-name"
        defaultValue={v?.country ?? profile.country ?? ''}
      />
      <div className="sm:col-span-2">
        <Checkbox
          key={String(v?.marketingOptIn ?? profile.marketingOptIn)}
          name="marketingOptIn"
          defaultChecked={v ? v.marketingOptIn === 'on' : Boolean(profile.marketingOptIn)}
        >
          Send me travel deals and inspiration.
        </Checkbox>
      </div>
      <div className="sm:col-span-2">
        <SubmitButton>Save changes</SubmitButton>
      </div>
    </form>
  )
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, idle)
  const e = state.fieldErrors ?? {}
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {state.message && (
        <div className="sm:col-span-2">
          <FormAlert tone={state.status === 'success' ? 'success' : 'error'}>
            {state.message}
          </FormAlert>
        </div>
      )}
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
        error={e.currentPassword}
        className="sm:col-span-2"
      />
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={e.password}
        hint="At least 8 characters, with a letter and a number."
      />
      <TextField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={e.confirmPassword}
      />
      <div className="sm:col-span-2">
        <SubmitButton>Change password</SubmitButton>
      </div>
    </form>
  )
}
