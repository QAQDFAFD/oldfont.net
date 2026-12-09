import type { Metadata } from 'next'
import Link from 'next/link'
import VintageLogoComposer from '@/components/ai/VintageLogoComposer'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/vintage-logo-maker')

const faqs = [
  {
    question: 'Can I sell shirts, mugs, or Etsy products made with Vintage Logo Maker?',
    answer:
      'Yes—commercial rights follow the license of the underlying open-source font (23 of our 24 hosted TTF fonts carry SIL OFL 1.1 or Apache 2.0 licenses). Paid Pro tiers with downloadable Commercial & POD License Certificates and 4K/Vector exports are currently paused and launching soon.'
  },
  {
    question: 'What vintage styles can I create here?',
    answer:
      'You can compose circular heritage roastery stamps, gothic streetwear crests, Victorian wedding monograms, Wild West wanted broadsides, and 1920s front-page newspaper headers.'
  },
  {
    question: 'Are the SVG badges editable in Illustrator and Cricut?',
    answer:
      'Yes. Vector SVG exports convert local open-source TTF typefaces into standalone paths so your cuts and scaling stay sharp without missing-font errors.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Vintage Logo Maker – Badges, Wanted Posters, Heritage Crests & Vector SVG',
    description:
      'Create vintage logos, heritage stamps, gothic streetwear crests, wedding monograms, and Wild West wanted posters with AI art direction. Export 300 DPI PNG & Vector SVG.',
    url,
    keywords: [
      'vintage logo maker',
      'vintage badge generator',
      'vintage poster maker',
      'wanted poster font generator',
      'old newspaper generator',
      'retro logo maker'
    ]
  })

export default function VintageLogoMakerPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'OldFont Vintage Logo & Badge Maker',
        url,
        description:
          'Design vintage badges, heritage stamps, wanted posters, and gothic crests with AI styling and Vector SVG export.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Vintage Logo Maker', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-10 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Vintage Logo Maker
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Heritage Badges, Merch &amp; Print-on-Demand</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          Vintage Logo Maker – Heritage Stamps, Crests &amp; Posters
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Pair classic Old English, wood-type western, and engraved Roman fonts with heritage frames in seconds. Built for coffee roasters, bars, streetwear brands, weddings, and Etsy POD sellers.
        </p>
      </header>

      <VintageLogoComposer />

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
        <Link href='/ai-font-generator'>AI 3D &amp; gold foil text effects</Link>
        <Link href='/vintage-font-generator'>Vintage font generator</Link>
        <Link href='/retro-font-generator'>Retro poster generator</Link>
        <Link href='/pricing'>Commercial &amp; POD licensing</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
