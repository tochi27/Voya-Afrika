import { LogoMark } from '@/components/brand/LogoMark'

/** Logo on the admin login screen. */
export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <LogoMark style={{ height: 48, width: 'auto' }} />
      <span style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-0.02em' }}>
        <span>VOYA</span>
        <span style={{ color: '#11744B' }}>AFRIKA</span>
      </span>
    </div>
  )
}

/** Small mark in the admin navigation. */
export function AdminIcon() {
  return <LogoMark style={{ height: 24, width: 'auto' }} />
}
