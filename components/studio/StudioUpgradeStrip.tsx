import Link from 'next/link'
import type { Route } from 'next'

type UpgradeCard = {
  id: string
  href: Route
  title: string
  subtitle: string
  src: string
  alt: string
  width: number
  height: number
}

const CARDS: UpgradeCard[] = [
  {
    id: 'gold-foil',
    href: '/ai-font-generator',
    title: '3D Gold Foil',
    subtitle: 'Gemini material lettering · 2K/4K transparent PNG',
    src: '/samples/gold-foil-3d.webp',
    alt: '3D antique gold foil lettering sample',
    width: 640,
    height: 400
  },
  {
    id: 'outlined-svg',
    href: '/ai-font-generator',
    title: 'Outlined Vector SVG',
    subtitle: 'opentype.js true <path> · Cricut & Illustrator',
    src: '/samples/outlined-vector.svg.webp',
    alt: 'Outlined vector SVG lettering sample',
    width: 640,
    height: 400
  },
  {
    id: 'tattoo-stencil',
    href: '/tattoo-font-generator',
    title: 'Mirrored Tattoo Stencil',
    subtitle: '300DPI PDF & SVG · 3"–6" ruler + AI skin try-on',
    src: '/samples/thermal-stencil.webp',
    alt: 'Mirrored 300DPI thermal tattoo stencil sample',
    width: 640,
    height: 400
  }
]

export default function StudioUpgradeStrip() {
  return (
    <section
      aria-label='Turn this text into Pro artwork'
      data-testid='studio-upgrade-strip'
      className='rounded-2xl border border-line bg-white p-3 shadow-soft dark:border-line-dark dark:bg-paper-dark sm:p-4'
    >
      <p className='mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-brass'>
        Turn This Text Into Pro Artwork
      </p>
      <div className='grid gap-2.5 sm:grid-cols-3'>
        {CARDS.map(card => (
          <Link
            key={card.id}
            href={card.href}
            className='group flex min-h-11 items-center gap-3 rounded-xl border border-line bg-parchment/40 p-2.5 transition hover:-translate-y-0.5 hover:border-ink/50 dark:border-line-dark dark:bg-[#1c1b18] dark:hover:border-white/30'
          >
            <img
              src={card.src}
              alt={card.alt}
              width={card.width}
              height={card.height}
              loading='lazy'
              decoding='async'
              className='h-16 w-24 shrink-0 rounded-lg border border-line object-cover dark:border-line-dark'
            />
            <span className='min-w-0 flex-1'>
              <span className='flex items-center justify-between gap-1 text-sm font-semibold text-ink group-hover:text-brass dark:text-ink-dark'>
                <span className='truncate'>{card.title}</span>
                <span aria-hidden='true' className='shrink-0 text-brass'>→</span>
              </span>
              <span className='mt-0.5 block text-[11px] leading-snug text-gray-700 dark:text-gray-300'>
                {card.subtitle}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
