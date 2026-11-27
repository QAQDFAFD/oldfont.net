import type { Metadata } from 'next'
import Link from 'next/link'
import FontIdentifierTool from '@/components/ai/FontIdentifierTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/font-identifier')

const faqs = [
  {
    question: 'How does the AI Font Identifier match vintage and Old English fonts?',
    answer:
      'Upload a photo of a poster, tattoo, wine label, or book title. Our matcher evaluates stroke contrast, serif terminals, blackletter angles, and era clues to return the closest free commercial-ready TTF alternatives you can preview and download immediately.'
  },
  {
    question: 'Are the matched fonts free for commercial use?',
    answer:
      'Yes. Matched fonts from our core catalog (such as UnifrakturCook, Pirata One, IM Fell DW Pica, Special Elite, Playfair Display, and Rye) carry SIL Open Font or Apache 2.0 licenses.'
  },
  {
    question: 'Can I edit the identified font right away?',
    answer:
      'Yes. Every match includes a direct "Style in AI Studio" link and a link to download the raw .TTF file.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Font Identifier – Find Vintage, Old English & Tattoo Fonts from an Image',
    description:
      'Identify vintage, blackletter, gothic, typewriter, and script fonts from any image. Discover free commercial-ready Google Font alternatives and download TTF files instantly.',
    url,
    keywords: [
      'font identifier',
      'font identifier from image',
      'identify font from image',
      'ai font finder',
      'identify vintage font'
    ]
  })

export default function FontIdentifierPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'OldFont AI Font Identifier',
        url,
        description:
          'Upload an image of vintage, gothic, or retro typography to find free matching fonts and downloadable TTF alternatives.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Font Identifier', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-10 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Font Identifier
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Visual Typography Finder</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          Font Identifier – Find Vintage &amp; Old English Fonts from Any Image
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Spot a vintage sign, tattoo, book cover, or retro logo you love? Upload the image to find the closest free, commercial-ready Old English, serif, western, or typewriter fonts.
        </p>
      </header>

      <FontIdentifierTool />

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Quick Anatomy Guide: Spotting Vintage Font Families</h2>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Blackletter / Fraktur</h3>
            <p className='mt-2 text-xs text-gray-700'>
              Diamond-tipped terminals, broken vertical stems, and split capitals (e.g. UnifrakturCook, Pirata One).
            </p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Old-Style &amp; Editorial Serif</h3>
            <p className='mt-2 text-xs text-gray-700'>
              Diagonal stress and bracketed serifs (EB Garamond, IM Fell DW Pica) vs. crisp high-contrast Victorian (Playfair Display).
            </p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Tuscan Wood Type</h3>
            <p className='mt-2 text-xs text-gray-700'>
              Split, curled, or notched serifs seen on 1880s circus and wanted posters (Rye, Sancreek).
            </p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Mechanical Typewriter</h3>
            <p className='mt-2 text-xs text-gray-700'>
              Uniform character widths with slab serifs and organic ink-ribbon texture (Special Elite, Courier New).
            </p>
          </div>
        </div>
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Frequently Asked Questions</h2>
        <div className='grid gap-4 md:grid-cols-2'>
          {faqs.map(faq => (
            <div key={faq.question} className='rounded-lg border border-brass/20 bg-white p-5'>
              <h3 className='font-semibold text-ink'>{faq.question}</h3>
              <p className='mt-2 text-sm text-gray-700'>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <nav aria-label='Related tools' className='flex flex-wrap gap-4 text-sm font-semibold text-ink underline underline-offset-4'>
        <Link href='/free-old-fonts-download'>Browse all 24 downloadable TTFs</Link>
        <Link href='/ai-font-generator'>AI vintage text effects</Link>
        <Link href='/old-english-font-generator'>Old English generator</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
