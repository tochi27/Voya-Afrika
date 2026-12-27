import type { Metadata } from 'next'
import { Manrope, Poppins } from 'next/font/google'
import React from 'react'

import { AccountProvider } from '@/components/account/AccountProvider'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MotionProvider } from '@/components/motion'
import { site } from '@/lib/site'
import './globals.css'

// Fonts from the developer brief's shortlist (Poppins, Manrope, Plus Jakarta Sans). The final
// choice is still to be agreed; swapping is a change here and in globals.css only.
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })
const poppins = Poppins({
  subsets: ['latin'],
  variable: '--font-poppins',
  weight: ['600', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${poppins.variable}`}>
      {/* Browser extensions (e.g. Grammarly) inject attributes on <body> before
          hydration; this silences only those attribute diffs on this element. */}
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        <MotionProvider>
          <AccountProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </AccountProvider>
        </MotionProvider>
      </body>
    </html>
  )
}
