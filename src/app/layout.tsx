import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { DM_Mono } from 'next/font/google'

import AgeGate from '@/app/_components/age-gate'
import CookieConsent from '@/app/_components/cookie-consent'
import SiteFooter from '@/app/_components/site-footer'

const rye = localFont({
  src: '../fonts/Rye-Regular.ttf',
  variable: '--font-rye',
  display: 'swap',
})

const chakraPetch = localFont({
  src: [
    { path: '../fonts/ChakraPetch-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../fonts/ChakraPetch-Italic.ttf', weight: '400', style: 'italic' },
    { path: '../fonts/ChakraPetch-Medium.ttf', weight: '500', style: 'normal' },
    { path: '../fonts/ChakraPetch-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: '../fonts/ChakraPetch-Bold.ttf', weight: '700', style: 'normal' },
  ],
  variable: '--font-chakra',
  display: 'swap',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
})

export const metadata: Metadata = {
  title: 'fuxem',
  description: 'fuxem is a dark-themed creator platform for verified adults, social discovery, uploads, and community.',
  other: {
    rating: 'adult',
    RATING: 'RTA-5042-1996-1400-1577-RTA',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body className={`${rye.variable} ${chakraPetch.variable} ${dmMono.variable}`}>
        <AgeGate />
        <CookieConsent />
        {children}
        <SiteFooter />
      </body>
    </html>
  )
}
