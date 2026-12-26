import type { SVGProps } from 'react'

/**
 * Placeholder vector trace of the VoyaAfrika "V" mark.
 * Replace with the designer's official SVG when available.
 */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 410 345"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      {/* Orange facet */}
      <path d="M6 53 L112 53 L166 158 L158 164 Z" fill="#F29C33" />
      <path d="M6 53 L158 164 L94 222 Z" fill="#D47A26" />
      {/* Sky-blue flight path + arrow */}
      <path
        d="M102 240 C160 180 230 110 322 60 L283 43 L401 6 L378 104 L345 62 C262 142 190 222 150 327 Z"
        fill="#6BB3D9"
      />
      <path
        d="M124 281 C184 205 255 128 343 64 L345 62 C262 142 190 222 150 327 Z"
        fill="#4A8BAB"
      />
      {/* Green blade */}
      <path d="M161 340 L245 340 L357 103 L340 82 C270 150 205 240 161 340 Z" fill="#11744B" />
      <path d="M161 340 L245 340 L206 253 Z" fill="#0E5236" />
    </svg>
  )
}
