import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/layout/InfoPage'
import { buildToolMetadata } from '@/lib/seo'
import { pageUrl } from '@/lib/site'

const url = pageUrl('/about')

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'About OldFont.net',
    description:
      'Learn about OldFont.net: free zero-login Unicode copy-and-paste tools, 50+ curated fonts, 24 direct TTF downloads, and optional DeepSeek AI typography tools.',
    url
  })

export default function AboutPage() {
  return (
    <InfoPage title='About OldFont.net'>
      <p>
        OldFont.net is a browser-based typography studio for vintage, Old English, gothic, tattoo, calligraphy, typewriter, and 1990s computer lettering. All core tools—including 18 copy-and-paste Unicode text styles, live previews across 50+ curated fonts (44 bundled web fonts plus 8 classic system fonts), standard 2× PNG exports, and 24 direct <code>.ttf</code> font downloads—are free to use with no account required.
      </p>
      <p>
        Optional server-side AI features powered by DeepSeek (AI 3D &amp; foil SVG text effects, tattoo skin try-on previews, era copywriting, vintage logo concept direction, and visual font matching) provide 5 free daily generations after signing in with your email. Paid subscription plans are currently paused while checkout is finalized, so no paid charges are active.
      </p>
      <p>
        OldFont.net is not a type foundry and does not claim ownership of third-party typefaces. Bundled preview fonts come from open-source releases (primarily Google Fonts), and the{' '}
        <Link className='underline underline-offset-4' href='/free-old-fonts-download'>Free Old Fonts Download</Link>{' '}
        catalog hosts 24 verified <code>.ttf</code> files—23 under SIL Open Font License 1.1 or Apache License 2.0 (commercial-friendly) and 1 marked personal-use only. Each file keeps its original license.
      </p>
      <h2 className='pt-2 text-xl font-semibold text-ink'>Studios &amp; Tools</h2>
      <ul className='list-disc space-y-2 pl-5'>
        <li><Link className='underline underline-offset-4' href='/old-font-generator'>Old Font Generator</Link> for 1700s–1940s antique, old school, and vintage previews.</li>
        <li><Link className='underline underline-offset-4' href='/old-english-font-generator'>Old English Font Generator</Link> for copy-and-paste Fraktur text and blackletter images.</li>
        <li><Link className='underline underline-offset-4' href='/gothic-font-generator'>Gothic Font Generator</Link> for dark blackletter, streetwear, and metal display lettering.</li>
        <li><Link className='underline underline-offset-4' href='/tattoo-font-generator'>Tattoo Font Generator</Link> for skin try-on previews, Roman numeral dates, and stencils.</li>
        <li><Link className='underline underline-offset-4' href='/calligraphy-font-generator'>Calligraphy Font Generator</Link> for cursive script copy-paste and handwritten signatures.</li>
        <li><Link className='underline underline-offset-4' href='/typewriter-font-generator'>Typewriter Font Generator</Link> for monospaced copy-paste notes and distressed paper PNGs.</li>
        <li><Link className='underline underline-offset-4' href='/vintage-font-generator'>Vintage Font Generator</Link> for 1800s editorial serifs, invitations, and labels.</li>
        <li><Link className='underline underline-offset-4' href='/retro-font-generator'>Retro Font Generator</Link> for 1960s–1980s concert posters, western boards, and arcade titles.</li>
        <li><Link className='underline underline-offset-4' href='/old-internet-font-generator'>Old Internet Font Generator</Link> for 1990s and Windows XP web and pixel faces.</li>
        <li><Link className='underline underline-offset-4' href='/ai-font-generator'>AI Font Generator</Link>, <Link className='underline underline-offset-4' href='/vintage-logo-maker'>Vintage Logo Maker</Link>, and <Link className='underline underline-offset-4' href='/font-identifier'>Font Identifier</Link> for optional DeepSeek AI workflows.</li>
        <li><Link className='underline underline-offset-4' href='/free-old-fonts-download'>Free Old Fonts Download</Link> for 24 direct <code>.ttf</code> files and license badges.</li>
      </ul>
      <p>
        For privacy details, usage terms, or support availability, see{' '}
        <Link className='underline underline-offset-4' href='/privacy'>Privacy</Link>,{' '}
        <Link className='underline underline-offset-4' href='/terms'>Terms</Link>, and{' '}
        <Link className='underline underline-offset-4' href='/contact'>Contact</Link>.
      </p>
    </InfoPage>
  )
}
