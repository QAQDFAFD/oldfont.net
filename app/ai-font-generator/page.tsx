import type { Metadata } from 'next'
import Link from 'next/link'
import AiTextEffectStudio from '@/components/ai/AiTextEffectStudio'
import EraCopywriterWidget from '@/components/ai/EraCopywriterWidget'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/ai-font-generator')

const faqs = [
  {
    question: 'Why does OldFont AI keep spelling 100% accurate?',
    answer:
      'Generic AI image generators frequently misspell letters or invent weird glyphs. OldFont anchors every render to real typographic font geometry first, then applies metallic gold, carved oak, liquid chrome, or letterpress materials.'
  },
  {
    question: 'Do I get free AI credits every day?',
    answer:
      'Yes. Every visitor starts with 3 free daily AI credits with no sign-up required. Upgrade to the $4.99 Starter Pass or Pro Studio for up to 300–1,200 monthly credits and 4K transparent PNG exports.'
  },
  {
    question: 'Can I use AI-rendered lettering for Etsy, Shopify, or client logos?',
    answer:
      'Yes. Starter Pass, Pro Studio, and Studio Max include a downloadable Commercial & Print-on-Demand (POD) Usage License Certificate.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'AI Font Generator – Gold Foil, Chrome, 3D Wood & Vintage Text Effects',
    description:
      'Generate 3D gold foil, carved oak, liquid chrome, 1890s letterpress, and neon text effects with 100% accurate spelling. Powered by real vintage fonts + AI styling.',
    url,
    keywords: [
      'ai font generator',
      'ai font generators',
      'ai text effect generator',
      '3d text generator ai',
      'gold foil text generator',
      'vintage text effect generator'
    ]
  })

export default function AiFontGeneratorPage({
  searchParams
}: {
  searchParams?: { text?: string; font?: string }
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'OldFont AI Font & Text Effect Generator',
        url,
        description:
          'Create glyph-locked AI vintage text effects in 24K gold foil, carved wood, liquid chrome, and 1890s letterpress.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'AI Font Generator', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-10 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / AI Font Generator
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Glyph-Locked AI Typography</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          AI Font Generator – Vintage 3D, Gold Foil &amp; Chrome Text Effects
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Turn any Old English, gothic, serif, or retro typeface into photorealistic 24K gold foil, carved oak, liquid chrome, or debossed 1890s letterpress—without garbled AI spelling.
        </p>
      </header>

      <AiTextEffectStudio
        initialText={searchParams?.text?.slice(0, 60) || 'OldFont'}
        initialFontId={searchParams?.font || 'unifraktur'}
      />

      <EraCopywriterWidget defaultEra='shakespearean' />

      <section className='rounded-2xl border border-brass/30 bg-gradient-to-br from-parchment/60 to-white p-6 sm:p-8'>
        <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
          <div className='space-y-2'>
            <span className='rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white'>
              Studio / POD Max Roadmap
            </span>
            <h2 className='text-2xl font-semibold text-ink'>
              Need a Custom Installable .TTF Font Package?
            </h2>
            <p className='max-w-2xl text-sm text-gray-700'>
              Studio / POD Max members can export outlined SVG alphabets today and reserve priority access to our upcoming full A–Z custom AI `.TTF/.OTF` font compiler for Mac, Windows, Canva, and Procreate.
            </p>
          </div>
          <Link
            href='/pricing'
            className='shrink-0 rounded-xl bg-brass px-5 py-3 text-sm font-semibold text-white shadow hover:bg-brass/90'
          >
            View Studio Plans →
          </Link>
        </div>
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Real Typography + AI Materials vs. Raw Prompt Generators</h2>
        <div className='overflow-x-auto rounded-xl border border-brass/30 bg-white'>
          <table className='w-full text-left text-sm text-gray-700'>
            <thead className='bg-parchment/70 text-xs uppercase text-ink'>
              <tr>
                <th className='px-4 py-3'>Feature</th>
                <th className='px-4 py-3'>OldFont AI Studio</th>
                <th className='px-4 py-3'>Generic AI Image Tools</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-brass/20'>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Spelling &amp; Letter Accuracy</td>
                <td className='px-4 py-3'>100% locked to authentic font glyphs</td>
                <td className='px-4 py-3'>Frequent typos and warped letters</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Transparent Alpha &amp; Vector SVG</td>
                <td className='px-4 py-3'>Instant 4K PNG &amp; outlined SVG</td>
                <td className='px-4 py-3'>Flat JPG/PNG with messy background</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Historical Font Matching</td>
                <td className='px-4 py-3'>52+ curated Fraktur, Serif, Typewriter &amp; Wood-Type faces</td>
                <td className='px-4 py-3'>Unpredictable random styles</td>
              </tr>
            </tbody>
          </table>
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
        <Link href='/vintage-logo-maker'>Vintage logo &amp; badge maker</Link>
        <Link href='/tattoo-font-generator'>Tattoo font try-on</Link>
        <Link href='/font-identifier'>AI font identifier</Link>
        <Link href='/pricing'>Pricing &amp; AI credits</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
