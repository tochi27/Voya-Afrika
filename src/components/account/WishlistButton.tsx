'use client'

import { Heart } from 'lucide-react'
import { motion } from 'motion/react'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

import { cn } from '@/lib/utils'
import { useAccount } from './AccountProvider'

export function WishlistButton({
  relationTo,
  id,
  title,
  className,
  variant = 'overlay',
}: {
  relationTo: 'destinations' | 'tours' | 'vacations'
  id: number
  title: string
  className?: string
  /** overlay: round button on top of an image. inline: pill with text. */
  variant?: 'overlay' | 'inline'
}) {
  const { isSaved, toggle } = useAccount()
  const router = useRouter()
  const pathname = usePathname()
  const [busy, setBusy] = useState(false)
  const saved = isSaved(relationTo, id)

  async function onClick(e: React.MouseEvent) {
    // Cards are links; keep the heart from navigating.
    e.preventDefault()
    e.stopPropagation()
    if (busy) return
    setBusy(true)
    const result = await toggle(relationTo, id)
    setBusy(false)
    if (result === 'login') router.push(`/login?next=${encodeURIComponent(pathname)}&saved=1`)
  }

  const label = saved ? `Remove ${title} from your wishlist` : `Save ${title} to your wishlist`

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={cn(
        variant === 'overlay'
          ? 'grid size-10 place-items-center rounded-full bg-white/90 shadow-md backdrop-blur transition-transform hover:scale-110'
          : 'inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-charcoal transition-colors hover:border-orange-500',
        className,
      )}
    >
      <motion.span
        key={saved ? 'on' : 'off'}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className="grid place-items-center"
      >
        <Heart
          aria-hidden
          className={cn('size-5', saved ? 'fill-orange-500 text-orange-500' : 'text-charcoal')}
        />
      </motion.span>
      {variant === 'inline' && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  )
}
