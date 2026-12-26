import { Camera } from 'lucide-react'

import type { PhotoCredit as Credit } from '@/lib/payload'
import { cn } from '@/lib/utils'

/** Small attribution label for Creative Commons photos, overlaid on an image corner. */
export function PhotoCredit({ credit, className }: { credit: Credit | null; className?: string }) {
  if (!credit) return null
  const body = (
    <>
      <Camera className="size-3" aria-hidden />
      <span>
        {credit.author}
        {credit.license && <> · {credit.license}</>}
      </span>
    </>
  )
  const classes = cn(
    'inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[0.65rem] text-white/90 backdrop-blur-sm',
    className,
  )
  return credit.sourceUrl ? (
    <a
      href={credit.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(classes, 'hover:bg-black/65')}
    >
      {body}
    </a>
  ) : (
    <span className={classes}>{body}</span>
  )
}
