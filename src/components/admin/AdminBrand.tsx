import { ArrowUpRight } from 'lucide-react'

import { LogoMark } from '@/components/brand/LogoMark'
import { site } from '@/lib/site'

/** Logo on the admin login screen. */
export function AdminLogo() {
  return (
    <div className="va-login-logo">
      <LogoMark style={{ height: 52, width: 'auto' }} />
      <span className="va-login-logo__word">
        <span>VOYA</span>
        <span className="va-login-logo__accent">AFRIKA</span>
      </span>
    </div>
  )
}

/** Small mark in the admin navigation. */
export function AdminIcon() {
  return <LogoMark style={{ height: 24, width: 'auto' }} />
}

/** Heading above the login form. */
export function LoginIntro() {
  return (
    <div className="va-login-intro">
      <h1>Welcome back</h1>
      <p>Sign in to manage trips, bookings and website content.</p>
    </div>
  )
}

/** Footer under the login form. */
export function LoginFooter() {
  return <p className="va-login-footer">{site.tagline}</p>
}

/** "View website" link in the admin header. */
export function ViewSiteAction() {
  return (
    <a href="/" target="_blank" rel="noopener noreferrer" className="va-view-site">
      View website <ArrowUpRight size={14} aria-hidden />
    </a>
  )
}
