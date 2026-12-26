import type { CheckboxField } from 'payload'

/**
 * Marks content that is still sample text written for the preview.
 * The admin dashboard lists everything flagged here so nothing unfinished goes live.
 */
export const sampleField = (
  overrides: Partial<Pick<CheckboxField, 'label' | 'defaultValue'>> & { description?: string } = {},
): CheckboxField => ({
  name: 'sample',
  type: 'checkbox',
  label: overrides.label ?? 'Sample text',
  defaultValue: overrides.defaultValue ?? false,
  admin: {
    position: 'sidebar',
    components: { Cell: '/components/admin/StatusCell#SampleCell' },
    description:
      overrides.description ??
      'Sample text written for the preview. Untick once the real content is in. The dashboard lists everything still ticked.',
  },
})
