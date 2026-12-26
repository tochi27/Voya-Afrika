import type { Access, FieldAccess } from 'payload'

type StaffRole = 'admin' | 'editor' | 'agent'

const roleOf = (user: unknown): StaffRole | null => {
  const u = user as { collection?: string; role?: StaffRole } | null
  return u?.collection === 'users' ? (u.role ?? null) : null
}

export const isStaff: Access = ({ req: { user } }) => roleOf(user) !== null
export const isAdmin: Access = ({ req: { user } }) => roleOf(user) === 'admin'
export const isAdminField: FieldAccess = ({ req: { user } }) => roleOf(user) === 'admin'
export const isStaffField: FieldAccess = ({ req: { user } }) => roleOf(user) !== null

/** Admins and editors manage website content. */
export const isContentEditor: Access = ({ req: { user } }) => {
  const role = roleOf(user)
  return role === 'admin' || role === 'editor'
}

export const anyone: Access = () => true

/** Public sees published docs only; staff see drafts too. */
export const publishedOrStaff: Access = ({ req: { user } }) =>
  roleOf(user) !== null ? true : { _status: { equals: 'published' } }

/** Staff see everything; a customer sees only documents linked to them. */
export const staffOrOwnCustomer =
  (field = 'customer'): Access =>
  ({ req: { user } }) => {
    if (roleOf(user) !== null) return true
    if ((user as { collection?: string } | null)?.collection === 'customers') {
      return { [field]: { equals: user!.id } }
    }
    return false
  }
