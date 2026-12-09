import type { Metadata } from 'next'
import Link from 'next/link'
import FontDownloadCatalog from '@/components/tools/FontDownloadCatalog'
import { DOWNLOADABLE_FONTS } from '@/lib/downloadable-fonts'
import { buildToolMetadata } from '@/lib/seo'
import { breadcrumbSchema, faqSchema, fontCollectionSchema, howToSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/free-old-fonts-download')
const primaryKeyword = 'free old fonts download'
const secondaryKeywords = [
  'antique font generator',
  'old english font download',
  'gothic font free download',
  'blackletter font ttf',
  'vintage font download',
  'medieval font free',
  'old style font download',
  'free gothic fonts',
  'antique fonts download',
  'free old english fonts',
  'free blackletter fonts',
  'free vintage fonts',
  'free gothic fonts ttf',
  'commercial free vintage fonts'
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Free Old Fonts Download – Old English & Antique TTF',
    description:
      'Download 24 free Old English, antique, gothic, typewriter, calligraphy, and vintage serif .TTF font files directly with SIL Open Font & Apache 2.0 licenses.',
    url,
    keywords: [primaryKeyword, ...secondaryKeywords]
  })

const faqs = [
  {
    question: 'Are these TTF font files direct downloads?',
    answer:
      'Yes. Every font card above hosts a verified .TTF file right on OldFont.net so you can click Download TTF and install immediately on Windows, Mac, or Linux—plus inspect the official Google Fonts specimen.'
  },
  {
    question: 'Can I use these vintage and Old English fonts commercially?',
    answer:
      'Yes for 23 of the 24 fonts, which carry the SIL Open Font License (1.1) or Apache License 2.0 allowing personal, client, logo, and Print-on-Demand use. Old Englishish Regular is marked personal-use only—check each badge before commercial projects.'
  },
  {
    question: 'How do I install a TTF font on Windows or Mac?',
    answer:
      'On Windows, right-click the downloaded .ttf file and choose Install. On macOS, double-click the .ttf file to open Font Book and click Install Font. Restart Word, Photoshop, Cricut, or Canva desktop if already open.'
  },
  {
    question: 'Do I need to download a font just to copy Old English text for Instagram?',
    answer:
      'No. Installed TTF fonts work in design apps and Word, not inside Instagram or TikTok captions. Use our Old English Font Generator for copy-and-paste Unicode text, or export transparent PNG/SVG artwork.'
  }
]

export default function FreeFontsDownloadPage() {
  const downloadableFontsSchema = fontCollectionSchema({
    name: 'Free Old Fonts Download — 24 Direct TTF Files',
    description:
      'Download 24 verified Old English, gothic, vintage serif, typewriter, calligraphy, and western TTF font files with clear license badges.',
    url,
    items: DOWNLOADABLE_FONTS.map(font => ({
      name: font.name,
      description: font.description,
      fileFormat: font.fileFormat
    }))
  })

  const installInstructionsSchema = howToSchema({
    name: 'How to Install Old TTF Fonts',
    description: 'Step-by-step guide to install downloaded .TTF fonts on Windows, macOS, and Linux.',
    steps: [
      {
        name: 'Windows Installation',
        text: 'Download the .ttf file, right-click it, and select "Install" or "Install for all users".'
      },
      {
        name: 'macOS Installation',
        text: 'Download the .ttf file, double-click to open it in Font Book, then click "Install Font".'
      },
      {
        name: 'Linux Installation',
        text: 'Copy the .ttf file to ~/.local/share/fonts/ and run fc-cache -f -v.'
      }
    ]
  })

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      downloadableFontsSchema,
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Free Old Fonts Download', url }
      ]),
      installInstructionsSchema,
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-12 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Free Old Fonts Download
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>24 Verified Direct TTF Files</p>
        <h1 className='text-3xl font-semibold text-ink md:text-4xl'>
          Free Old Fonts Download – Direct Old English, Gothic &amp; Vintage TTF
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Type your own text below to preview all {DOWNLOADABLE_FONTS.length} hosted vintage, Old English, gothic, calligraphy, western, and typewriter fonts before downloading direct <code>.ttf</code> files with clear commercial license badges.
        </p>
      </header>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Direct Download Fonts</h2>
        <FontDownloadCatalog />
      </section>

      <section className='rounded-2xl border border-brass/30 bg-gradient-to-br from-parchment/50 to-white p-8'>
        <h2 className='mb-6 text-2xl font-semibold text-ink'>How to Install Downloaded TTF Fonts</h2>
        <div className='grid gap-6 md:grid-cols-3'>
          <div className='space-y-2'>
            <h3 className='font-semibold text-ink'>Windows 10 / 11</h3>
            <ol className='space-y-1 text-sm text-gray-700'>
              <li>1. Click Download TTF on any font card.</li>
              <li>2. Right-click the <code>.ttf</code> file.</li>
              <li>3. Choose &ldquo;Install&rdquo; or &ldquo;Install for all users&rdquo;.</li>
            </ol>
          </div>
          <div className='space-y-2'>
            <h3 className='font-semibold text-ink'>macOS</h3>
            <ol className='space-y-1 text-sm text-gray-700'>
              <li>1. Click Download TTF on any font card.</li>
              <li>2. Double-click the file to open Font Book.</li>
              <li>3. Click &ldquo;Install Font&rdquo;.</li>
            </ol>
          </div>
          <div className='space-y-2'>
            <h3 className='font-semibold text-ink'>Cricut, Canva &amp; Procreate</h3>
            <ol className='space-y-1 text-sm text-gray-700'>
              <li>1. Install on your system or import TTF into Procreate.</li>
              <li>2. Or export ready-made Vector SVG in{' '}
                <Link href='/old-font-generator' className='underline'>OldFont Studio</Link>.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Frequently Asked Questions</h2>
        <div className='grid gap-4 md:grid-cols-2'>
          {faqs.map(faq => (
            <div key={faq.question} className='rounded-lg border border-brass/20 bg-white p-5 shadow-sm'>
              <h3 className='font-semibold text-ink'>{faq.question}</h3>
              <p className='mt-2 text-sm text-gray-700'>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <nav aria-label='Related tools' className='flex flex-wrap gap-4 text-sm font-semibold text-ink underline underline-offset-4'>
        <Link href='/old-english-font-generator'>Old English copy &amp; paste</Link>
        <Link href='/tattoo-font-generator'>Tattoo font generator</Link>
        <Link href='/ai-font-generator'>AI vintage text effects</Link>
        <Link href='/vintage-logo-maker'>Vintage logo &amp; badge maker</Link>
      </nav>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
