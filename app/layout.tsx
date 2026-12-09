import type { Metadata } from 'next'
import '@/styles/globals.css'
import { coreFontVariables } from '@/lib/core-fonts'
import { HOME_URL } from '@/lib/site'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { UserProvider } from '@/components/providers/UserProvider'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Container from '@/components/layout/Container'
import GoogleAnalytics from '@/components/layout/GoogleAnalytics'
import StudioModals from '@/components/providers/StudioModals'

export const metadata: Metadata = {
  metadataBase: new URL('https://oldfont.net'),
  title: {
    default: 'OldFont.net – Old Font Generator, Vintage AI Text Studio & Tattoo Fonts',
    template: '%s | OldFont.net'
  },
  description:
    'Free old font generator: copy & paste 18 vintage & Old English Unicode styles, preview 50+ gothic, typewriter & retro fonts, or create AI text effects, tattoo stencils & Vector SVG.',
  keywords: [
    'old font generator',
    'old fonts online',
    'old fonts generator',
    'old style font generator',
    'vintage font generator',
    'old english font generator',
    'tattoo font generator',
    'gothic font generator',
    'typewriter font generator',
    'ai font generator',
    'calligraphy font generator',
    'free old fonts download'
  ],
  authors: [{ name: 'OldFont.net' }],
  creator: 'OldFont.net',
  publisher: 'OldFont.net',
  formatDetection: {
    email: false,
    address: false,
    telephone: false
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: HOME_URL,
    title: 'OldFont.net – Old Font Generator & Vintage AI Typography Studio',
    description:
      'Copy & paste 18 vintage Unicode text styles, preview 50+ fonts, try tattoos on skin, and export PNG/SVG.',
    siteName: 'OldFont.net',
    images: [
      {
        url: '/og/og-image.png',
        width: 1200,
        height: 630,
        alt: 'OldFont.net - Old Font Generator & Vintage AI Studio'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OldFont.net – Old Font Generator & Vintage AI Studio',
    description:
      'Copy & paste Old English & vintage text, try tattoo fonts on skin, render AI gold-foil effects & export SVG.',
    images: ['/og/og-image.png']
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/logo-icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }]
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={coreFontVariables}>
      <body className='min-h-screen bg-parchment text-ink dark:bg-parchment-dark dark:text-ink-dark transition-colors duration-300'>
        <ThemeProvider>
          <UserProvider>
            <SiteHeader />
            <main>
              <Container>{children}</Container>
            </main>
            <SiteFooter />
            <StudioModals />
            <GoogleAnalytics />
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
