import { cn } from '@/lib/utils'
import { LogoMark } from './LogoMark'

type LogoProps = {
  /** `dark` = for light backgrounds, `light` = for photos / dark backgrounds */
  tone?: 'dark' | 'light'
  showTagline?: boolean
  className?: string
}

export function Logo({ tone = 'dark', showTagline = false, className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-auto shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-xl font-extrabold tracking-tight">
          <span className={tone === 'light' ? 'text-white' : 'text-charcoal'}>VOYA</span>
          <span className={tone === 'light' ? 'text-green-100' : 'text-green-600'}>AFRIKA</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 text-[0.65rem] font-medium tracking-wide',
              tone === 'light' ? 'text-white/80' : 'text-charcoal-soft',
            )}
          >
            Explore Africa | Discover the World.
          </span>
        )}
      </span>
    </span>
  )
}
