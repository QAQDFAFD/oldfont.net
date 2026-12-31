import type { Metadata } from 'next'
import Link from 'next/link'
import ProStudioLinkLine from '@/components/studio/ProStudioLinkLine'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/calligraphy-font-generator')
const calligraphyFontIds = [
  'eagle-lake',
  'monsieur-la-doulaise',
  'meddon',
  'jim-nightshade',
  'cormorant',
  'playfair-display',
  'almendra-regular',
  'almendra-display'
]

const faqs = [
  {
    question: 'Can I create a transparent calligraphy signature PNG or SVG?',
    answer:
      'Yes. Choose any flowing script face in the Calligraphy Studio below, pick Transparent background, and export a crisp 4K transparent PNG or Vector SVG for digital documents, watermarks, or Cricut vinyl.'
  },
  {
    question: 'How do I copy and paste calligraphy text for Instagram or TikTok?',
    answer:
      'Use the Unicode Calligraphy copy box at the top of the page. Script, Bold Script, and Tattoo Scroll Script convert letters into mathematical script Unicode symbols you can paste almost anywhere.'
  },
  {
    question: 'Which calligraphy font works best for wedding invitations vs. tattoos?',
    answer:
      'Monsieur La Doulaise and Cormorant Garamond give formal copperplate elegance for wedding invites. Eagle Lake has slightly thicker brush strokes that age better in script tattoos.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Calligraphy Font Generator – Script Copy & Paste, Signatures & Transparent SVG',
    description:
      'Free calligraphy font generator: copy cursive script Unicode text, design handwritten signatures, or create wedding and tattoo calligraphy in Eagle Lake & Copperplate with transparent PNG/SVG.',
    url,
    keywords: [
      'calligraphy font generator',
      'calligraphy text generator',
      'calligraphy signature generator',
      'cursive font generator',
      'vintage script font generator'
    ]
  })

export default function CalligraphyFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'Calligraphy Font Generator & Signature Studio',
        url,
        description:
          'Copy cursive Unicode calligraphy text or export transparent PNG and vector SVG handwritten signatures.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Calligraphy Font Generator', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-8 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Calligraphy Font Generator
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Copperplate, Brush Script &amp; Signatures</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          Calligraphy Font Generator – Script Copy &amp; Paste + Signatures
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Create flowing calligraphy for wedding names, handwritten signatures, photography watermarks, and script tattoos. Copy Unicode cursive instantly or export transparent PNG/SVG.
        </p>
      </header>

      <UnicodeTextTool
        heading='Copy & paste calligraphy & script text'
        defaultText='Eleanor Vance'
        description='Copy flowing Unicode script, bold brush cursive, and ornate scroll frames for bios and captions.'
        styles={['script', 'bold-script', 'tattoo-scroll', 'serif-italic', 'serif-bold-italic', 'small-caps']}
      />

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Calligraphy Signature &amp; Invitation Studio</h2>
        <p className='text-gray-700'>
          Preview Copperplate, Brush, and archival handwritten fonts with gold-foil ink, curved arches, or transparent backgrounds.
        </p>
        <FontGeneratorTool
          pageTitle='Calligraphy & Signature Maker'
          pageDescription='Design wedding titles, handwritten signatures, and script tattoos.'
          primaryKeyword='calligraphy font generator'
          defaultFontId='eagle-lake'
          allowedFontIds={calligraphyFontIds}
        />
      </section>

      <ProStudioLinkLine />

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
        <Link href='/vintage-font-generator'>Vintage font generator</Link>
        <Link href='/tattoo-font-generator'>Tattoo font generator</Link>
        <Link href='/ai-font-generator'>AI gold foil calligraphy effects</Link>
        <Link href='/free-old-fonts-download'>Download calligraphy TTFs</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
