import type { Metadata } from 'next'
import Link from 'next/link'
import TattooLetteringStudio from '@/components/ai/TattooLetteringStudio'
import FinishedWorkGallery from '@/components/studio/FinishedWorkGallery'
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
      'Old English blackletter (UnifrakturCook, Unifraktur Maguntia, Pirata One, Texturina) works well for bold forearms and chest pieces, while fine-line Typewriter (Special Elite) and flowing Calligraphy scripts (Eagle Lake, Monsieur La Doulaise, Meddon) suit wrists, ribs, and collarbones. All 9 tattoo studio fonts are locally hosted .ttf files that export as true outlined vector paths.'
  },
  {
    question: 'How do I preview a tattoo font on my skin before getting inked?',
    answer:
      'Use the Tattoo Skin Try-On Studio above: choose a body location hint (Forearm, Collarbone, Wrist, Neck, Chest, or Back), upload your own real body photo (compressed locally to 1536px) or pick one of 3 built-in royalty-free sample body-part images, then drag or slide position and rotation. Run AI Photorealistic Skin Try-On to see realistic healed black/slightly-gray ink blended with skin pores, lighting, and curvature, then drag the Before/After comparison slider. Free email sign-in includes 2 free 1K preview renders per day.'
  },
  {
    question: 'Can my tattoo artist use the exported stencil?',
    answer:
      'Yes. Open the 300DPI Mirrored Thermal Tattoo Stencil panel in the studio for the exact same text and font. Choose Outline Only (Thermal Transfer) or Solid Black Fill, pick a 3", 4", 5", or 6" physical width at 300DPI with a printed size ruler, and keep the default horizontal mirror ON (Mirrored for Thermal Paper — Mirrored for direct skin transfer). Download a clean SVG, print-ready PNG, or exact-size PDF. The Pro Export Pass ($4.99 one-time, zero auto-renewal) unlocks watermark-free stencil downloads plus outlined vector SVG and 4K exports.'
  },
  {
    question: 'Do you support Roman numeral date tattoos?',
    answer:
      'Yes. Pick any birth or anniversary date in the Roman Numeral Date Tattoo Helper inside the studio above to convert it automatically and preview it in classical engraved Cinzel lettering, then try it on skin or export a 300DPI mirrored thermal stencil.'
  },
  {
    question: 'Does AI tattoo try-on alter the rest of my photo?',
    answer:
      'The Gemini image engine is instructed to keep every other region of your target photo untouched—same person, background, clothing, lighting, and aspect ratio—while rendering only the exact glyph reference text as realistic black/slightly-gray healed tattoo ink on the chosen body area. Your photos are compressed locally to ≤1536px before upload and never stored by OldFont.net.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Tattoo Font Generator – Skin Try-On, Roman Numerals & Thermal Stencil',
    description:
      'Preview tattoo fonts on skin with AI try-on: Old English, gothic, cursive script, fine-line typewriter & Roman numeral dates. Upload or use a sample body photo, compare Before/After, and export a 300DPI mirrored thermal stencil (SVG, PNG, PDF).',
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
          'AI tattoo skin try-on with exact glyph reference, Before/After comparison slider, and 300DPI mirrored thermal tattoo stencil SVG/PDF export in Old English, gothic, cursive, typewriter, and Roman numerals.'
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

      <FinishedWorkGallery variant='tattoo' showStudioLink={false} />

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
