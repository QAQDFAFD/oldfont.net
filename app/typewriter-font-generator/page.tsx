import type { Metadata } from 'next'
import Link from 'next/link'
import EraCopywriterWidget from '@/components/ai/EraCopywriterWidget'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema } from '@/lib/schema'

const url = 'https://oldfont.net/typewriter-font-generator'
const primaryKeyword = 'typewriter font generator'
const secondaryKeywords = [
  'vintage font generator',
  'retro typewriter text online',
  'monospace font generator',
  'vintage text generator',
  'retro font generator',
  'old font generator',
  'typewriter text generator',
  'monospaced font generator',
  'retro poster maker',
  'typewriter poster generator',
  'vintage text poster maker',
  'retro monospace poster',
  'old timey font generator'
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Typewriter Font Generator – Copy & Paste, Tattoo Stencil & Vintage Paper PNG/SVG',
    description:
      'Copy & paste Unicode typewriter monospace text, rewrite copy into 1940s noir telegrams, or preview Special Elite & Courier on vintage paper with PNG, Vector SVG & tattoo stencil export.',
    url,
    keywords: [primaryKeyword, ...secondaryKeywords]
  })

export default function TypewriterFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'Typewriter Font Generator – Retro Text',
        url,
        description:
          'Preview and copy typewriter-style monospaced text for retro designs, captions, and code-inspired branding.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: 'https://oldfont.net/' },
        { name: 'Typewriter Font Generator', url }
      ])
    ]
  }

  return (
    <div className='space-y-10 pb-16'>
      <div className='space-y-4'>
        <p className='text-sm font-semibold uppercase tracking-wide text-brass'>{primaryKeyword}</p>
        <h1 className='text-3xl font-semibold text-ink'>Typewriter Font Generator – Copy &amp; Paste Text (Free)</h1>
        <p className='text-lg text-gray-700'>
          Channel analog charm with this free {primaryKeyword} for copy and paste. Preview vintage monospaced fonts, set your preferred size and
          line height, and export PNG images for newsletters or nostalgic designs.
        </p>
      </div>

      <UnicodeTextTool heading='Copy &amp; paste typewriter text' defaultText='Typewriter Text 1942'
        description='Unicode monospace letters and digits paste into bios, captions and chats like a typed note.'
        styles={['monospace', 'small-caps', 'spaced-caps']} />

      <FontGeneratorTool
        pageTitle='Typewriter Font & Stencil Studio'
        pageDescription='Create retro monospaced lettering, 1940s noir notes, and fine-line tattoo stencils.'
        primaryKeyword={primaryKeyword}
        secondaryKeywords={secondaryKeywords}
        defaultFontId='typewriter'
        defaultSurface='newspaper'
        showTattooControls
      />

      <EraCopywriterWidget defaultEra='noir-1940s' />

      <p className='text-gray-700'>
        Want more 90s computer fonts like Courier New, Tahoma and pixel terminals? Try the{' '}
        <Link href='/old-internet-font-generator' className='underline'>old internet font generator</Link>.
        For poster display faces, use the <Link href='/retro-font-generator' className='underline'>retro font generator</Link>.
        For antique serifs, use the <Link href='/vintage-font-generator' className='underline'>vintage font generator</Link>.
      </p>

      <section className='prose prose-stone max-w-none space-y-6 text-gray-800'>
        <h2>How to Create Typewriter Text</h2>
        <p>
          Typewriter fonts mimic classic mechanical keyboards with uniform spacing and subtle ink irregularities. Use
          this generator to test a few variations, then export a PNG for blog headers or retro design mockups. Increasing the line height improves readability for longer paragraphs, while smaller sizes with
          tight spacing feel authentic to vintage printouts.
        </p>
        <p>
          Because everything runs in the browser, you can experiment freely without installing fonts. The Export PNG feature lets you download your design as a retro poster with custom background. Copied HTML requires the matching font stylesheet on the destination website.
        </p>

        <h2>Best Places to Use Typewriter Fonts</h2>
        <p>
          Use a typewriter face when you want a nostalgic voice: journaling apps, note-taking interfaces, cocktail
          menus, or detective-themed event invites. Pair the font with warm parchment backgrounds for extra
          authenticity, or mix it with modern sans-serif text for contrast.
        </p>
        <p>
          For headlines, scale up the font size and keep line height close to 1.1 for dense, punchy titles. For body
          text, increase line height to 1.4–1.6 to maintain clarity on mobile screens.
        </p>
      </section>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
