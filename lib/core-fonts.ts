import { Inter, Cormorant_Garamond } from 'next/font/google'

// Core UI faces loaded globally across all routes.
export const bodyFont = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  preload: true
})

export const displayFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
  preload: true
})

export const coreFontVariables = [bodyFont.variable, displayFont.variable].join(' ')
