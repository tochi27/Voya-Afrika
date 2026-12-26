'use client'

import type { DefaultCellComponentProps } from 'payload'

import { StatusBadge } from './StatusBadge'

/** List-view cell that shows a select value as a coloured status pill. */
export function StatusCell({ cellData }: DefaultCellComponentProps) {
  return <StatusBadge value={typeof cellData === 'string' ? cellData : null} />
}

/** Checkbox column shown as a tick, instead of raw true/false. */
export function YesNoCell({ cellData }: DefaultCellComponentProps) {
  return cellData ? (
    <span className="va-yes" aria-label="Yes">
      ✓
    </span>
  ) : (
    <span className="va-no" aria-label="No">
      —
    </span>
  )
}

/** "Sample" flag shown as a review status. */
export function SampleCell({ cellData }: DefaultCellComponentProps) {
  return cellData ? (
    <span className="va-badge va-badge--orange">Needs review</span>
  ) : (
    <span className="va-badge va-badge--green">Ready</span>
  )
}
