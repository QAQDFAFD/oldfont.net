import type { Metadata } from 'next'
import Link from 'next/link'
import TattooLetteringStudio from '@/components/ai/TattooLetteringStudio'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/tattoo-font-generator')
const tattooFontIds = [
  'unifraktur',
  'unifraktur-maguntia',
  'pirata',
  'texturina',
  'typewriter',
  'eagle-lake',
  'monsieur-la-doulaise',
  'meddon',
  'jim-nightshade',
  'cinzel',
  'medieval',
  'grenze-gotisch'
]

const faqs = [
  {
    question: 'What are the best fonts for name and quote tattoos?',
    answer:
      'Old English blackletter (UnifrakturCook, Pirata One) works well for bold forearms and chest pieces, while fine-line Typewriter (Special Elite) and flowing Calligraphy scripts (Eagle Lake, Monsieur La Doulaise) suit wrists, ribs, and collarbones.'
  },
  {
    question: 'How do I preview a tattoo font on my skin before getting inked?',
    answer:
      'Use the Tattoo Skin Try-On Studio above to choose your placement or upload a photo of your own arm, collarbone, or wrist. Adjust size, rotation, and ink opacity, or run AI Photorealistic Skin Try-On.'
  },
  {
    question: 'Can my tattoo artist use the exported stencil?',
    answer:
      'Yes. Use the Tattoo Stencil SVG export (with optional horizontal mirror flip) to hand your artist a crisp black-on-white vector outline ready for thermal transfer paper.'
  },
  {
    question: 'Do you support Roman numeral date tattoos?',
    answer:
      'Yes. Pick any birth or anniversary date in the Roman Numeral Date Tattoo Helper inside the studio above to convert it automatically and preview it in classical engraved Cinzel lettering.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Tattoo Font Generator – Skin Try-On, Roman Numerals & Thermal Stencil',
    description:
      'Preview tattoo fonts on skin for free: Old English, cursive script, fine-line typewriter & Roman numeral dates. Upload your arm photo and export a mirror-ready tattoo stencil.',
    url,
    keywords: [
      'tattoo font generator',
      'tattoo lettering generator',
      'old english tattoo font',
      'cursive tattoo font',
      'typewriter tattoo font',
      'roman numeral tattoo font generator'
    ]
  })

export default function TattooFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'OldFont Tattoo Font Generator & Skin Try-On',
        url,
        description:
          'Preview tattoo lettering in Old English, cursive script, typewriter, and Roman numerals on skin and export thermal transfer stencils.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Tattoo Font Generator', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-10 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Tattoo Font Generator
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Tattoo Lettering &amp; Stencil Studio</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          Tattoo Font Generator – Skin Try-On, Cursive &amp; Old English
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Test tattoo names, Roman numeral dates, and fine-line quotes before visiting your artist. Preview lettering blended onto skin, copy Unicode script, or export a mirror-ready stencil.
        </p>
      </header>

      <TattooLetteringStudio />

      <UnicodeTextTool
        heading='Copy & paste tattoo bio & caption styles'
        defaultText='Loyalty & Honor'
        description='Quickly copy Old English, ornate scroll script, and fine typewriter Unicode styles.'
        styles={['fraktur', 'bold-fraktur', 'tattoo-scroll', 'script', 'monospace', 'gothic-cross']}
      />

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Tattoo Stencil &amp; Vector Lettering Studio</h2>
        <p className='text-gray-700'>
          Fine-tune letter spacing, arch curves, and outline stroke weight, then export a clean PNG or outlined Vector SVG stencil.
        </p>
        <FontGeneratorTool
          pageTitle='Tattoo Lettering Stencil Maker'
          pageDescription='Fine-tune spacing, curve, and mirrored thermal stencil output.'
          primaryKeyword='tattoo font generator'
          defaultFontId='unifraktur'
          allowedFontIds={tattooFontIds}
          showTattooControls
        />
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Tattoo Font Placement &amp; Longevity Guide</h2>
        <div className='overflow-x-auto rounded-xl border border-brass/30 bg-white'>
          <table className='w-full text-left text-sm text-gray-700'>
            <thead className='bg-parchment/70 text-xs uppercase text-ink'>
              <tr>
                <th className='px-4 py-3'>Tattoo Style</th>
                <th className='px-4 py-3'>Best Body Placement</th>
                <th className='px-4 py-3'>Minimum Safe Height</th>
                <th className='px-4 py-3'>Aging &amp; Ink Spread Note</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-brass/20'>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Old English / Blackletter</td>
                <td className='px-4 py-3'>Forearm, chest, spine, knuckles</td>
                <td className='px-4 py-3'>1.2 – 2.0 inches</td>
                <td className='px-4 py-3'>Keep inner counters open so strokes stay legible after 10+ years.</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Cursive / Copperplate Script</td>
                <td className='px-4 py-3'>Collarbone, ribs, inner bicep</td>
                <td className='px-4 py-3'>0.7 – 1.2 inches</td>
                <td className='px-4 py-3'>Avoid overly tight loop spacing on high-movement skin.</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Typewriter (Special Elite)</td>
                <td className='px-4 py-3'>Wrist, ankle, side rib, shoulder</td>
                <td className='px-4 py-3'>0.35 – 0.6 inches</td>
                <td className='px-4 py-3'>Clean monospaced separation prevents letters from blurring together.</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Roman Numerals (Cinzel)</td>
                <td className='px-4 py-3'>Collarbone, forearm band, bicep</td>
                <td className='px-4 py-3'>0.5 – 1.0 inches</td>
                <td className='px-4 py-3'>Flared serifs stay sharp; add dot separators between month, day, year.</td>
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
        <Link href='/old-english-font-generator'>Old English font generator</Link>
        <Link href='/calligraphy-font-generator'>Calligraphy font generator</Link>
        <Link href='/typewriter-font-generator'>Typewriter font generator</Link>
        <Link href='/free-old-fonts-download'>Download tattoo TTF fonts</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
