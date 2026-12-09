import Link from 'next/link'
import Container from './Container'

export default function SiteFooter() {
  return (
    <footer className='relative z-10 mt-20 border-t border-line bg-white py-14 dark:border-line-dark dark:bg-paper-dark'>
      <Container>
        <div className='grid gap-10 sm:grid-cols-2 lg:grid-cols-4'>
          <div>
            <div className='flex items-center gap-2.5'>
              <img src='/logo-icon.svg' alt='OldFont.net' width={28} height={28} className='h-7 w-7 rounded-md' />
              <p className='font-display text-base font-semibold tracking-tight text-ink dark:text-ink-dark'>OldFont.net</p>
            </div>
            <p className='mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark'>
              Archival letterpress, gothic, tattoo, and retro AI typography studio. Copy Unicode text free or export 4K PNG, Vector SVG, and thermal tattoo stencils.
            </p>
          </div>

          <div>
            <p className='font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted dark:text-muted-dark'>
              Font Generators
            </p>
            <ul className='mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300'>
              <li><Link href='/old-font-generator' className='hover:text-brass'>Old Font Generator</Link></li>
              <li><Link href='/old-english-font-generator' className='hover:text-brass'>Old English Font Generator</Link></li>
              <li><Link href='/tattoo-font-generator' className='hover:text-brass'>Tattoo Font Generator</Link></li>
              <li><Link href='/gothic-font-generator' className='hover:text-brass'>Gothic Font Generator</Link></li>
              <li><Link href='/calligraphy-font-generator' className='hover:text-brass'>Calligraphy Font Generator</Link></li>
              <li><Link href='/typewriter-font-generator' className='hover:text-brass'>Typewriter Font Generator</Link></li>
              <li><Link href='/vintage-font-generator' className='hover:text-brass'>Vintage Font Generator</Link></li>
              <li><Link href='/retro-font-generator' className='hover:text-brass'>Retro Font Generator</Link></li>
              <li><Link href='/old-internet-font-generator' className='hover:text-brass'>Old Internet Font Generator</Link></li>
            </ul>
          </div>

          <div>
            <p className='font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted dark:text-muted-dark'>
              AI &amp; Design Studio
            </p>
            <ul className='mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300'>
              <li><Link href='/ai-font-generator' className='hover:text-brass'>AI 3D &amp; Foil Text Effects</Link></li>
              <li><Link href='/vintage-logo-maker' className='hover:text-brass'>Vintage Logo &amp; Badge Maker</Link></li>
              <li><Link href='/font-identifier' className='hover:text-brass'>AI Font Identifier</Link></li>
              <li><Link href='/free-old-fonts-download' className='hover:text-brass'>Free Old Fonts Download (24 TTF)</Link></li>
              <li><Link href='/pricing' className='hover:text-brass'>Pro Pricing &amp; POD Licensing</Link></li>
            </ul>
          </div>

          <div>
            <p className='font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted dark:text-muted-dark'>
              Colophon &amp; Legal
            </p>
            <p className='mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark'>
              Built for designers, tattoo studios, Etsy sellers, and creators who love heritage typography.
            </p>
            <ul className='mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300'>
              <li><Link href='/about' className='hover:text-brass'>About</Link></li>
              <li><Link href='/contact' className='hover:text-brass'>Contact</Link></li>
              <li><Link href='/privacy' className='hover:text-brass'>Privacy</Link></li>
              <li><Link href='/terms' className='hover:text-brass'>Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className='mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-muted dark:border-line-dark dark:text-muted-dark'>
          <span>© {new Date().getFullYear()} OldFont.net. Archival Type Foundry &amp; AI Studio.</span>
          <span className='font-mono text-[11px] uppercase tracking-wider'>SIL OFL · SVG · 4K PNG</span>
        </div>
      </Container>
    </footer>
  )
}
