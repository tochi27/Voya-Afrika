import {
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CircleAlert,
  Inbox,
  PenLine,
  Plus,
  Users,
  Wallet,
} from 'lucide-react'
import Link from 'next/link'
import type { ServerProps } from 'payload'

import { ROLES, roleOf } from '@/access'

import { getDashboardData } from './dashboard-data'
import { StatusBadge, statusLabel } from './StatusBadge'

const ENQUIRY_TYPES: Record<string, string> = {
  flight: 'Flight request',
  hotel: 'Hotel request',
  tour: 'Tour',
  vacation: 'Vacation',
  transfer: 'Airport transfer',
  visa: 'Visa assistance',
  'visa-consultation': 'Visa consultation',
  support: 'Support',
  general: 'General',
}

/** Welcome banner, key numbers, recent activity and launch checklist, above the collection cards. */
export async function Dashboard({ payload, user }: ServerProps) {
  const data = await getDashboardData(payload)
  const firstName = (user as { name?: string } | undefined)?.name?.split(' ')[0]
  // What each role sees (brief §5 roles): the customer team gets enquiries and bookings,
  // Content Management gets the launch checklist, Super Administrators get everything.
  const role = roleOf(user ? { ...user, collection: 'users' } : null)
  const isSuperAdmin = role === ROLES.superAdmin
  const isOps = isSuperAdmin || role === ROLES.operations
  const customerTeam = isOps || role === ROLES.support
  const showChecklist = isSuperAdmin || role === ROLES.content
  const remaining = data.checklist.filter((c) => !c.done).length

  const stats = [
    {
      icon: Inbox,
      label: 'New enquiries',
      value: String(data.stats.newEnquiries),
      note: data.stats.newEnquiries ? 'Waiting for a reply' : 'All caught up',
      href: '/admin/collections/enquiries?where[status][equals]=new',
      tone: 'orange',
    },
    {
      icon: CalendarCheck,
      label: 'Awaiting confirmation',
      value: String(data.stats.awaiting),
      note: data.stats.awaiting ? 'Paid. Confirm availability' : 'Nothing to confirm',
      href: '/admin/collections/bookings?where[and][0][status][equals]=pending&where[and][1][paymentStatus][equals]=paid',
      tone: 'green',
    },
    {
      icon: Wallet,
      label: 'Paid online · 30 days',
      value: data.stats.revenue,
      note: `${data.stats.paidCount} payment${data.stats.paidCount === 1 ? '' : 's'}`,
      href: '/admin/collections/bookings?where[paymentStatus][equals]=paid',
      tone: 'gold',
    },
    {
      icon: Users,
      label: 'Customers',
      value: String(data.stats.customers),
      note: `${data.stats.customersThisMonth} new this month`,
      href: '/admin/collections/customers',
      tone: 'sky',
    },
  ].filter((st) => isOps || st.label !== 'Paid online · 30 days')

  return (
    <div className="va-dash">
      <section className="va-hero">
        <div className="va-hero__glow" aria-hidden />
        <div className="va-hero__text">
          <p className="va-hero__date">{data.today}</p>
          <h1 className="va-hero__title">
            {data.greeting}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="va-hero__sub">
            {!customerTeam
              ? 'Here is the website content still waiting before launch.'
              : data.stats.newEnquiries + data.stats.awaiting > 0
                ? `You have ${data.stats.newEnquiries} new enquir${data.stats.newEnquiries === 1 ? 'y' : 'ies'} and ${data.stats.awaiting} booking${data.stats.awaiting === 1 ? '' : 's'} to confirm.`
                : 'Everything is up to date. Here is how VoyaAfrika is doing.'}
          </p>
        </div>
        <div className="va-hero__actions">
          {(isOps || role === ROLES.content) && (
            <Link href="/admin/collections/tours/create" className="va-btn va-btn--light">
              <Plus size={16} aria-hidden /> New tour
            </Link>
          )}
          {showChecklist && (
            <Link href="/admin/collections/posts/create" className="va-btn va-btn--light">
              <PenLine size={16} aria-hidden /> New blog post
            </Link>
          )}
          <a href="/" target="_blank" rel="noopener noreferrer" className="va-btn va-btn--accent">
            View website <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </section>

      {customerTeam && (
        <>
          <section className="va-stats" aria-label="Key numbers">
            {stats.map(({ icon: Icon, label, value, note, href, tone }) => (
              <Link key={label} href={href} className={`va-stat va-stat--${tone}`}>
                <span className="va-stat__icon">
                  <Icon size={20} aria-hidden />
                </span>
                <span className="va-stat__label">{label}</span>
                <span className="va-stat__value">{value}</span>
                <span className="va-stat__note">{note}</span>
              </Link>
            ))}
          </section>

          <div className="va-grid">
            <section className="va-panel">
              <header className="va-panel__head">
                <h2>Latest enquiries</h2>
                <Link href="/admin/collections/enquiries">View all</Link>
              </header>
              {data.enquiries.length ? (
                <ul className="va-list">
                  {data.enquiries.map((e) => (
                    <li key={e.id}>
                      <Link href={`/admin/collections/enquiries/${e.id}`} className="va-list__row">
                        <span className="va-avatar" aria-hidden>
                          {e.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="va-list__main">
                          <strong>{e.name}</strong>
                          <span>
                            {ENQUIRY_TYPES[e.type] ?? statusLabel(e.type)} · {e.when}
                          </span>
                        </span>
                        <StatusBadge value={e.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="va-empty">
                  No enquiries yet. They will appear here as visitors get in touch.
                </p>
              )}
            </section>

            <section className="va-panel">
              <header className="va-panel__head">
                <h2>Latest bookings</h2>
                <Link href="/admin/collections/bookings">View all</Link>
              </header>
              {data.bookings.length ? (
                <ul className="va-list">
                  {data.bookings.map((b) => (
                    <li key={b.id}>
                      <Link href={`/admin/collections/bookings/${b.id}`} className="va-list__row">
                        <span className="va-ref">{b.reference}</span>
                        <span className="va-list__main">
                          <strong>{b.name}</strong>
                          <span>
                            {b.amount} · {b.when}
                          </span>
                        </span>
                        <span className="va-list__badges">
                          <StatusBadge value={b.status} />
                          <StatusBadge value={b.paymentStatus} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="va-empty">
                  No bookings yet. Online bookings and payments will show here.
                </p>
              )}
            </section>
          </div>
        </>
      )}

      {showChecklist && (
        <section className="va-panel va-checklist">
          <header className="va-panel__head">
            <h2>Launch checklist</h2>
            <span className={`va-progress ${remaining === 0 ? 'va-progress--done' : ''}`}>
              {data.checklist.length - remaining} of {data.checklist.length} ready
            </span>
          </header>
          <ul className="va-checks">
            {data.checklist.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className={`va-check ${item.done ? 'is-done' : ''}`}>
                  {item.done ? (
                    <BadgeCheck size={20} aria-hidden className="va-check__icon" />
                  ) : (
                    <CircleAlert size={20} aria-hidden className="va-check__icon" />
                  )}
                  <span>
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
