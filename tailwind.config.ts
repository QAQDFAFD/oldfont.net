import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: '#faf8f4',
          dark: '#111110'
        },
        ink: {
          DEFAULT: '#151412',
          dark: '#f3f0ea'
        },
        brass: {
          DEFAULT: '#9e3524',
          dark: '#e07a5f'
        },
        paper: {
          DEFAULT: '#ffffff',
          subtle: '#f3efe8',
          dark: '#181715'
        },
        line: {
          DEFAULT: '#e6e1d8',
          strong: '#d4cdc1',
          dark: '#2a2825'
        },
        muted: {
          DEFAULT: '#5c5852',
          dark: '#a39e95'
        },
        'parchment-dark': '#111110',
        'ink-dark': '#f3f0ea'
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(21, 20, 18, 0.04), 0 8px 24px -12px rgba(21, 20, 18, 0.08)'
      }
    }
  },
  plugins: []
}

export default config
