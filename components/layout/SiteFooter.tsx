import Link from 'next/link'
import Container from './Container'

export default function SiteFooter() {
  return (
    <footer className='mt-16 border-t border-brass/30 bg-white py-12 dark:border-gray-700 dark:bg-gray-900'>
      <Container>
        <div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-4'>
          <div>
            <p className='text-lg font-semibold text-ink dark:text-gray-100'>OldFont.net</p>
            <p className='mt-2 text-sm text-gray-700 dark:text-gray-400'>
              Vintage, gothic, tattoo, and retro AI typography studio. Copy Unicode text free or export 4K PNG, Vector SVG, and thermal tattoo stencils.
            </p>
          </div>

          <div>
            <p className='text-sm font-semibold text-ink dark:text-gray-100'>Font Generators</p>
            <ul className='mt-2 space-y-2 text-sm text-gray-700 dark:text-gray-400'>
              <li><Link href='/old-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Old Font Generator</Link></li>
              <li><Link href='/old-english-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Old English Font Generator</Link></li>
              <li><Link href='/tattoo-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Tattoo Font Generator</Link></li>
              <li><Link href='/gothic-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Gothic Font Generator</Link></li>
              <li><Link href='/calligraphy-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Calligraphy Font Generator</Link></li>
              <li><Link href='/typewriter-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Typewriter Font Generator</Link></li>
              <li><Link href='/vintage-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Vintage Font Generator</Link></li>
              <li><Link href='/retro-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Retro Font Generator</Link></li>
              <li><Link href='/old-internet-font-generator' className='hover:text-brass dark:hover:text-amber-400'>Old Internet Font Generator</Link></li>
            </ul>
          </div>

          <div>
            <p className='text-sm font-semibold text-ink dark:text-gray-100'>AI &amp; Design Studio</p>
            <ul className='mt-2 space-y-2 text-sm text-gray-700 dark:text-gray-400'>
              <li><Link href='/ai-font-generator' className='hover:text-brass dark:hover:text-amber-400'>AI 3D &amp; Gold Text Effects</Link></li>
              <li><Link href='/vintage-logo-maker' className='hover:text-brass dark:hover:text-amber-400'>Vintage Logo &amp; Badge Maker</Link></li>
              <li><Link href='/font-identifier' className='hover:text-brass dark:hover:text-amber-400'>AI Font Identifier</Link></li>
              <li><Link href='/free-old-fonts-download' className='hover:text-brass dark:hover:text-amber-400'>Free Old Fonts Download (24 TTF)</Link></li>
              <li><Link href='/pricing' className='hover:text-brass dark:hover:text-amber-400'>Pro Pricing &amp; POD Licensing</Link></li>
            </ul>
          </div>

          <div>
            <p className='text-sm font-semibold text-ink dark:text-gray-100'>About &amp; Legal</p>
            <p className='mt-2 text-sm text-gray-700 dark:text-gray-400'>
              Built for designers, tattoo studios, Etsy sellers, and creators who love heritage typography.
            </p>
            <ul className='mt-2 space-y-2 text-sm text-gray-700 dark:text-gray-400'>
              <li><Link href='/about' className='hover:text-brass dark:hover:text-amber-400'>About</Link></li>
              <li><Link href='/contact' className='hover:text-brass dark:hover:text-amber-400'>Contact</Link></li>
              <li><Link href='/privacy' className='hover:text-brass dark:hover:text-amber-400'>Privacy</Link></li>
              <li><Link href='/terms' className='hover:text-brass dark:hover:text-amber-400'>Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className='mt-8 border-t border-brass/15 pt-6 text-xs text-gray-600 dark:border-gray-800 dark:text-gray-500'>
          © {new Date().getFullYear()} OldFont.net. All rights reserved.
        </div>
      </Container>
    </footer>
  )
}
