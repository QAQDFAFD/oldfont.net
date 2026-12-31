import type { Metadata } from 'next'
import Link from 'next/link'
import FinishedWorkGallery from '@/components/studio/FinishedWorkGallery'
import FontGeneratorTool from '@/components/tools/FontGeneratorTool'
import UnicodeTextTool from '@/components/tools/UnicodeTextTool'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/gothic-font-generator')
const gothicFontIds = [
  'unifraktur',
  'unifraktur-maguntia',
  'pirata',
  'texturina',
  'grenze',
  'grenze-gotisch',
  'germania-one',
  'astloch',
  'bokor',
  'medieval',
  'uncial-antiqua',
  'metamorphous'
]

const faqs = [
  {
    question: 'How do I copy and paste gothic font text?',
    answer:
      'Type in the box above and click Copy on Bold Old English, Gothic Cross Fraktur, or Medieval Crest. Those styles use Unicode Fraktur characters compatible with Instagram, Discord, TikTok, and Steam.'
  },
  {
    question: 'What is the difference between gothic, blackletter, and Old English fonts?',
    answer:
      'In typography, "gothic" historically refers to medieval blackletter scripts (Textura, Fraktur, Rotunda) often nicknamed Old English. Today it also covers dark display faces like Pirata One and Germania One.'
  },
  {
    question: 'Can I make transparent gothic PNGs or vector SVGs for hoodies and logos?',
    answer:
      'Yes. Use the Gothic Image & Vector Studio below to pick velvet or transparent backgrounds, add crimson or gold-foil ink, and export high-DPI PNG or outlined Vector SVG.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Gothic Font Generator – Copy & Paste Blackletter, Gangster & Dark PNG/SVG',
    description:
      'Free gothic font generator: copy & paste blackletter and ornate cross text, or design gothic logos and streetwear lettering in Pirata One, Texturina & Unifraktur with PNG/SVG export.',
    url,
    keywords: [
      'gothic font generator',
      'gothic font copy and paste',
      'gothic text generator',
      'blackletter font generator',
      'gangster old english font',
      'dark gothic lettering'
    ]
  })

export default function GothicFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'Gothic Font Generator',
        url,
        description:
          'Copy and paste gothic Unicode blackletter text or create dark gothic PNG and vector SVG artwork.'
      }),
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Gothic Font Generator', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-8 pb-16 pt-4'>
      <header className='space-y-3'>
        <nav aria-label='Breadcrumb' className='text-sm text-gray-600'>
          <Link href='/' className='underline'>Home</Link> / Gothic Font Generator
        </nav>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>Blackletter, Dark Apparel &amp; Gaming Bios</p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          Gothic Font Generator – Copy &amp; Paste + Dark Logo Studio
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Generate copy-and-paste gothic Fraktur text with crosses and medieval crests, or design bold blackletter graphics in 12 authentic gothic typefaces.
        </p>
      </header>

      <UnicodeTextTool
        heading='Copy & paste gothic & blackletter text'
        defaultText='Dark Majesty'
        description='Copy bold Fraktur, gothic cross frames, and medieval crest lettering straight into bios and gamer tags.'
        styles={['bold-fraktur', 'fraktur', 'gothic-cross', 'medieval-crest', 'double-struck', 'small-caps']}
      />

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Gothic &amp; Blackletter Graphics Studio</h2>
        <p className='text-gray-700'>
          Preview Pirata One, Texturina, Germania One, and Grenze Gotisch on dark velvet or transparent backgrounds.
        </p>
        <FinishedWorkGallery showStudioLink={false} />
        <FontGeneratorTool
          pageTitle='Gothic Poster & Apparel Studio'
          pageDescription='Craft dark gothic titles with metallic gold or crimson ink.'
          primaryKeyword='gothic font generator'
          defaultFontId='pirata'
          defaultSurface='velvet'
          defaultFrame='gothic-border'
          allowedFontIds={gothicFontIds}
        />
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>Gothic vs. Old English vs. Medieval Uncial</h2>
        <div className='grid gap-4 sm:grid-cols-3'>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Blackletter / Fraktur</h3>
            <p className='mt-2 text-sm text-gray-700'>
              Sharp broken strokes and diamond terminals (UnifrakturCook, Astloch). Best for traditional Old English mastheads and tattoos.
            </p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Modern Street Gothic</h3>
            <p className='mt-2 text-sm text-gray-700'>
              Condensed geometric blackletter (Pirata One, Germania One, Grenze Gotisch). Ideal for merch, metal covers, and gaming clans.
            </p>
          </div>
          <div className='rounded-lg border border-brass/30 bg-white p-5'>
            <h3 className='font-semibold text-ink'>Celtic &amp; Manuscript Uncial</h3>
            <p className='mt-2 text-sm text-gray-700'>
              Rounded medieval book hand (Uncial Antiqua, MedievalSharp). Easier to read in fantasy titles and RPG maps.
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
        <Link href='/old-english-font-generator'>Old English font generator</Link>
        <Link href='/tattoo-font-generator'>Tattoo font generator</Link>
        <Link href='/ai-font-generator'>AI liquid chrome &amp; gold effects</Link>
        <Link href='/free-old-fonts-download'>Download gothic TTF fonts</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
