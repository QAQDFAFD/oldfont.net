import type { Metadata } from 'next'
import Link from 'next/link'
import ProStudioLinkLine from '@/components/studio/ProStudioLinkLine'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { fontOptions, studioFontVariables } from '@/lib/fonts'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL } from '@/lib/site'

const url = 'https://oldfont.net/old-font-generator'
const primaryKeyword = 'old font generator'
const secondaryKeywords = [
  'old english font generator',
  'old english font text generator copy and paste',
  'old english generator font',
  'olde english font generator',
  'old style font generator',
  'old font easy',
  'old fonts generator',
  'vintage font generator',
  'gothic font generator',
  'medieval font generator',
  'antique font generator',
  'old school font generator',
  'old times font',
  'classic serif font generator',
  'heritage font generator',
  'display font generator',
  'old font poster maker',
  'vintage poster text generator',
  'retro poster font generator',
  'old english poster maker',
  'text poster generator',
  'old timey font generator'
]

const eras = [
  { era: '1700s & colonial print', fonts: 'IM Fell DW Pica, Cardo, EB Garamond', fontId: 'fell', sample: 'Ye Olde Almanack' },
  { era: '1800s & Victorian', fonts: 'Libre Baskerville, Playfair Display, Almendra Display', fontId: 'playfair-display', sample: 'Grand Exhibition 1851' },
  { era: 'Wild West wanted posters', fonts: 'Rye, Sancreek', fontId: 'rye', sample: 'WANTED' },
  { era: '1900s–1920s newspapers', fonts: 'Abril Fatface, Vollkorn, Merriweather', fontId: 'abril-fatface', sample: 'Extra! Extra!' },
  { era: '1930s–1940s typewritten notes', fonts: 'Special Elite, Courier New', fontId: 'typewriter', sample: 'Classified Report' },
  { era: 'Medieval & Old English', fonts: 'UnifrakturCook, Texturina, Uncial Antiqua', fontId: 'unifraktur', sample: 'Olde Tavern' }
]

const faqs = [
  {
    question: 'What styles are included in the Old Font Generator?',
    answer:
      'You can preview 50+ historical and old school fonts spanning 1700s colonial print, Victorian serifs, Wild West wood type, 1920s newspaper display, 1940s typewriters, and medieval Old English blackletter.'
  },
  {
    question: 'Can I copy and paste old timey or old school text for free?',
    answer:
      'Yes. The Unicode copy box on this page converts your phrase into script, Old English Fraktur, small caps, and monospace letters you can paste into Instagram, TikTok, Discord, and Word with no sign-up.'
  },
  {
    question: 'When should I export a PNG image instead of copying Unicode text?',
    answer:
      'Unicode copy-paste works well for bios and short usernames, while exporting a 2x PNG preserves the exact letterforms of vintage fonts like IM Fell DW Pica, Rye, or Playfair Display for posters, signs, and invitations.'
  },
  {
    question: 'Can I download these old fonts to install on my computer?',
    answer:
      'Yes. Visit our Free Old Fonts Download page for 24 direct .ttf files with clear SIL Open Font License and Apache 2.0 commercial usage badges.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Old Font Generator – Antique & Old School Fonts',
    description:
      'Preview 50+ old school, antique, and old timey fonts from 1700s colonial print and Victorian posters to 1940s typewriters. Copy Unicode text or export crisp PNGs free.',
    url,
    keywords: [primaryKeyword, ...secondaryKeywords]
  })

export default function OldFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'Old Font Generator – Vintage, Antique & Old School Fonts',
        url,
        description:
          'Preview vintage, antique, old school, gothic and typewriter fonts online, copy old timey Unicode text, or export PNG images.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Old Font Generator', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-10 pb-16'>
      <div className='space-y-4'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'><Link href='/' className='underline'>Home</Link> / Old Font Generator</nav>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>Old Font Generator – Vintage, Antique &amp; Old Timey Text</h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Preview your words in 50+ old school, antique, and old timey fonts—from 1700s colonial print and Victorian posters to 1940s typewriters. Export a PNG for invitations,
          logos and signs, or copy old fashioned Unicode text straight into your bio.
        </p>
      </div>

      <FontGeneratorTool
        pageTitle='Old Font Generator'
        pageDescription='Pick a vintage font, adjust the layout, then export a PNG.'
        primaryKeyword={primaryKeyword}
        secondaryKeywords={secondaryKeywords}
        defaultFontId='fell'
      />

      <UnicodeTextTool heading='Copy &amp; paste old timey text' defaultText='Old Timey Text'
        description='These styles are Unicode letters, so they paste into Instagram, TikTok, Discord and most apps.'
        styles={['script', 'fraktur', 'small-caps', 'monospace', 'bold-script', 'bold-fraktur']} />

      <ProStudioLinkLine />

      <section className={`space-y-4 ${studioFontVariables}`}>
        <h2 className='text-2xl font-semibold text-ink'>Old fonts by era</h2>
        <p className='text-gray-700'>Not sure which font fits? Start with the era you want to recreate, then pick one of these in the font list above.</p>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {eras.map(item => (
            <div key={item.era} className='rounded-lg border border-brass/30 bg-white p-5'>
              <h3 className='font-semibold text-ink'>{item.era}</h3>
              <p className='mt-3 text-2xl text-ink' style={{ fontFamily: fontOptions.find(font => font.id === item.fontId)?.fontFamily }}>{item.sample}</p>
              <p className='mt-3 text-sm text-gray-700'>Try: {item.fonts}</p>
            </div>
          ))}
        </div>
      </section>

      <section className='space-y-4 text-gray-700'>
        <h2 className='text-2xl font-semibold text-ink'>How to use the old font generator</h2>
        <ol className='list-decimal space-y-2 pl-6'>
          <li>Type your name, title or phrase in the text box.</li>
          <li>Choose a font from the list. The preview updates instantly.</li>
          <li>Adjust size, line height, background color and padding.</li>
          <li>Press Export PNG to download a high-resolution image (2× pixel ratio).</li>
        </ol>
        <p>
          Need text you can paste instead of an image? Use the copy &amp; paste box above, or the{' '}
          <Link href='/old-english-font-generator' className='underline'>Old English text generator</Link> for gothic lettering.
          Looking for 90s web fonts like Comic Sans and Tahoma? Try the{' '}
          <Link href='/old-internet-font-generator' className='underline'>old internet font generator</Link>. To install a font on your
          computer, visit <Link href='/free-old-fonts-download' className='underline'>free old fonts download</Link>.
        </p>
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Frequently asked questions</h2>
        <div className='grid gap-4 md:grid-cols-2'>
          {faqs.map(faq => (
            <div key={faq.question} className='rounded-lg border border-brass/20 bg-white p-5'>
              <h3 className='font-semibold text-ink'>{faq.question}</h3>
              <p className='mt-2 text-sm text-gray-700'>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
