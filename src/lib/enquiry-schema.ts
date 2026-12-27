/** Shared between the enquiry form (client) and the server action. */

export const ENQUIRY_TYPES = [
  'flight',
  'hotel',
  'tour',
  'vacation',
  'transfer',
  'visa',
  'visa-consultation',
  'support',
  'general',
] as const
export type EnquiryType = (typeof ENQUIRY_TYPES)[number]

export type ExtraField = {
  name: string
  label: string
  type?: 'text' | 'date' | 'month' | 'datetime-local' | 'number' | 'select'
  required?: boolean
  placeholder?: string
  options?: string[]
  min?: number
  /** Grid width on larger screens. */
  half?: boolean
}

export type EnquiryState =
  | { status: 'idle' }
  | { status: 'success'; reference: string }
  | {
      status: 'error'
      message: string
      fieldErrors?: Record<string, string>
      /** Submitted values, so the form can be refilled after React resets it. */
      values?: Record<string, string>
    }

export const MIN_FILL_MS = 1500
