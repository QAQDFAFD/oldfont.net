import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OldFont.net - Old Font Generator & AI Typography Studio',
    short_name: 'OldFont',
    description:
      'Copy & paste 18 vintage Unicode styles, preview 50+ historical fonts, try tattoos on skin, and export 4K PNG or Vector SVG.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf8f4',
    theme_color: '#151412',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      },
      {
        src: '/logo-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml'
      }
    ]
  }
}
