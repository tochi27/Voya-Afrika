import type { Access, FieldAccess } from 'payload'

/**
 * The four admin roles proposed in the developer brief (§5). Final named users and permissions
 * are still to be confirmed by VoyaAfrika; see docs/admin-roles.md for the proposed matrix.
 *
 * The stored values predate the brief and are kept so existing accounts keep working:
 * 'admin' = Super Administrator, 'editor' = Content Management, 'agent' = Customer Support.
 */
export const ROLES = {
  superAdmin: 'admin',
  operations: 'operations',
  support: 'agent',
  content: 'editor',
} as const

export type StaffRole = (typeof ROLES)[keyof typeof ROLES]

export const ROLE_OPTIONS = [
  {
    label: 'Super Administrator: everything, including team and settings',
    value: ROLES.superAdmin,
  },
  {
    label: 'Operations / Booking Management: bookings, partners, offerings',
    value: ROLES.operations,
  },
  { label: 'Customer Support: enquiries, and view bookings and customers', value: ROLES.support },
  { label: 'Content Management: website pages, blog, destinations, media', value: ROLES.content },
]

export const roleOf = (user: unknown): StaffRole | null => {
  const u = user as { collection?: string; role?: StaffRole } | null
  return u?.collection === 'users' ? (u.role ?? null) : null
}

const allow =
  (...roles: StaffRole[]): Access =>
  ({ req: { user } }) => {
    const role = roleOf(user)
    return role !== null && roles.includes(role)
  }
const allowField =
  (...roles: StaffRole[]): FieldAccess =>
  ({ req: { user } }) => {
    const role = roleOf(user)
    return role !== null && roles.includes(role)
  }

const { superAdmin, operations, support, content } = ROLES

/** Any team member. */
export const isStaff: Access = ({ req: { user } }) => roleOf(user) !== null
export const isStaffField: FieldAccess = ({ req: { user } }) => roleOf(user) !== null

/** Super Administrator only: team, settings, deletions, payment records. */
export const isAdmin = allow(superAdmin)
export const isAdminField = allowField(superAdmin)

/** Operations / Booking Management: bookings, booking documents, partners, online-payment approval. */
export const isOperations = allow(superAdmin, operations)
export const isOperationsField = allowField(superAdmin, operations)

/** The customer team: operations and support. Enquiries, and customer and booking records. */
export const isCustomerTeam = allow(superAdmin, operations, support)
export const isCustomerTeamField = allowField(superAdmin, operations, support)

/** Content Management: website pages, blog, FAQs, destinations, testimonials. */
export const isContentEditor = allow(superAdmin, content)

/** Tours and packages: content writes them, operations owns the partner and pricing side. */
export const canEditOfferings = allow(superAdmin, operations, content)

export const anyone: Access = () => true

/** Public sees published docs only; staff see drafts too. */
export const publishedOrStaff: Access = ({ req: { user } }) =>
  roleOf(user) !== null ? true : { _status: { equals: 'published' } }

/** The customer team sees everything; a customer sees only documents linked to them. */
export const customerTeamOrOwnCustomer =
  (field = 'customer'): Access =>
  (args) => {
    if (isCustomerTeam(args) === true) return true
    const user = args.req.user
    if ((user as { collection?: string } | null)?.collection === 'customers') {
      return { [field]: { equals: user!.id } }
    }
    return false
  }
