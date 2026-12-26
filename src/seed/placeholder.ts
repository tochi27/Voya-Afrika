import sharp from 'sharp'

const palettes: [string, string, string][] = [
  ['#0E5236', '#4A8BAB', '#6BB3D9'], // green → sky
  ['#0A3A27', '#11744B', '#F29C33'], // deep green → orange
  ['#386D87', '#6BB3D9', '#F6EEDC'], // sky → sand
  ['#A95E1C', '#F29C33', '#F5B05C'], // sunset
  ['#0E5236', '#A07F3C', '#C9A45C'], // green → gold
  ['#11744B', '#1A8C5C', '#6BB3D9'], // lush
]

/**
 * Generates a branded, clearly-labelled placeholder photo (JPEG).
 * Replace these with licensed photography in the admin.
 */
export async function placeholderImage(seed: number, width = 1600, height = 1000) {
  const [a, b, c] = palettes[seed % palettes.length]
  const rings = Array.from({ length: 14 }, (_, i) => {
    const r = 120 + i * 70
    return `<ellipse cx="${width * (0.25 + (seed % 3) * 0.25)}" cy="${height * 0.85}" rx="${r * 1.6}" ry="${r}" fill="none" stroke="white" stroke-opacity="${0.12 - i * 0.006}" stroke-width="2"/>`
  }).join('')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/>
        <stop offset="0.6" stop-color="${b}"/>
        <stop offset="1" stop-color="${c}"/>
      </linearGradient>
      <radialGradient id="sun" cx="${0.7 - (seed % 4) * 0.12}" cy="0.3" r="0.35">
        <stop offset="0" stop-color="white" stop-opacity="0.35"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.5" fill="white" fill-opacity="0.12"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" fill="url(#sun)"/>
    <rect width="100%" height="100%" fill="url(#dots)"/>
    ${rings}
    <!-- Label sits top-centre so it survives cover-cropping at any card ratio -->
    <rect x="${width / 2 - 150}" y="${height * 0.2}" width="300" height="48" rx="24" fill="black" fill-opacity="0.3"/>
    <text x="${width / 2}" y="${height * 0.2 + 32}" font-family="Arial, sans-serif" font-size="20" fill="white" fill-opacity="0.9" text-anchor="middle">Placeholder image</text>
  </svg>`

  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer()
}
