import type { Metadata } from 'next'
import Link from 'next/link'
import EraCopywriterWidget from '@/components/ai/EraCopywriterWidget'
import MaterialLetteringStudio from '@/components/ai/MaterialLetteringStudio'
import FinishedWorkGallery from '@/components/studio/FinishedWorkGallery'
import { buildToolMetadata } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/ai-font-generator')

const faqs = [
  {
    question: 'Does OldFont AI build custom font files?',
    answer:
      'No. OldFont AI is a finished vintage, gothic, and Old English art-lettering material renderer plus a true outlined vector studio—not a custom font compiler. Gemini image rendering produces finished 3D material artwork, and opentype.js converts the exact text into true <path> outlined vector SVG. Free open-source .ttf font files are available on our Free Old Fonts Download page (/free-old-fonts-download).'
  },
  {
    question: 'Why does OldFont AI keep spelling 100% accurate?',
    answer:
      'OldFont AI uses a two-stage glyph-locked workflow. First, your browser draws a deterministic high-contrast glyph reference image using the real selected Old English, gothic, or vintage font. Then Gemini applies only the physical material, depth, and lighting while preserving every letter spelling, glyph shape, and layout from that reference—so no garbled AI spelling.'
  },
  {
    question: 'Do I get free AI renders every day?',
    answer:
      'Yes. Free email sign-in includes 2 free AI preview renders per day at 1K watermarked preview quality across 3D material lettering and AI tattoo skin try-on. The $4.99 one-time Pro Export Pass adds 20 HD AI Render Credits that never expire (1 credit = 2K transparent/high-res, optional 2 credits = 4K print-ready) plus 30 days of unlimited deterministic outlined SVG, 4K transparent PNG, and 300DPI mirrored thermal stencil exports. Paid checkout is currently paused while billing is finalized.'
  },
  {
    question: 'Can I use AI-rendered lettering for Etsy, Shopify, or client logos?',
    answer:
      'Yes with the Pro Export Pass. Commercial & POD usage rights cover all rendered lettering artwork and SIL OFL/Apache font outlines, with one personal-use exception: Old Englishish Regular. Free previews are for evaluation and personal preview use.'
  },
  {
    question: 'What download formats are included for 3D material lettering?',
    answer:
      'After Gemini renders your material lettering, OldFont.net extracts a clean alpha matte from the pure black or white backdrop and gives you a transparent PNG plus the original showcase version. Pro Export Pass unlocks watermark-free 2K or 4K transparent PNGs and a matching opentype.js outlined vector SVG (<path> only, zero <text>).'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'AI Font Generator – 3D Gold Foil, Chrome & Outlined SVG',
    description:
      'Render glyph-locked 3D antique gold foil, liquid chrome, carved oak, gothic silver, distressed print, and wax seal art lettering with Gemini. Download transparent PNG cutouts and true opentype.js outlined vector SVG. 2 free AI preview renders daily.',
    url,
    keywords: [
      'ai font generator',
      'ai material lettering',
      '3d gold foil text generator',
      'liquid chrome text generator',
      'outlined vector svg font generator',
      'vintage text effect generator'
    ]
  })

export default function AiFontGeneratorPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      applicationSchema({
        name: 'OldFont AI Material Lettering & Outlined Vector Studio',
        url,
        description:
          'Glyph-locked Gemini 3D material art lettering studio with transparent PNG alpha cutouts, 4K 300DPI exports, and true opentype.js outlined vector SVG—not custom font binaries.'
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
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>
          Glyph-Locked Gemini Material Lettering + True Outlined Vector Studio
        </p>
        <h1 className='text-3xl font-semibold text-ink sm:text-4xl'>
          AI Font Generator – 3D Material Art Lettering &amp; Outlined Vector Studio
        </h1>
        <p className='max-w-3xl text-lg text-gray-700'>
          Turn any Old English, gothic, or vintage phrase into finished 3D antique gold foil, liquid chrome, carved oak
          &amp; brass, gothic silver, distressed print, or wax-seal art lettering with 100% locked spelling. This is a
          finished art-lettering renderer and true outlined vector studio—not a custom font-file builder. Need free
          open-source <code>.ttf</code> files?{' '}
          <Link href='/free-old-fonts-download' className='font-semibold underline underline-offset-4'>
            Download 24 verified .ttf fonts →
          </Link>
        </p>
      </header>

      <FinishedWorkGallery
        ids={['gold-foil', 'liquid-chrome', 'outlined-svg', 'forearm-tryon', 'thermal-stencil']}
        showStudioLink={false}
      />

      <MaterialLetteringStudio initialText='OldFont' initialFontId='unifraktur' />

      <EraCopywriterWidget defaultEra='shakespearean' />

      <section className='rounded-2xl border border-brass/30 bg-gradient-to-br from-parchment/60 to-white p-6 sm:p-8'>
        <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
          <div className='space-y-2'>
            <span className='rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white'>
              Finished Art Lettering · Not a .ttf Builder
            </span>
            <h2 className='text-2xl font-semibold text-ink'>
              Need Ready-to-Install .ttf Fonts? Download 24 Free Open-Source Files
            </h2>
            <p className='max-w-2xl text-sm text-gray-700'>
              OldFont AI renders finished lettering artwork and true outlined vector SVG—it does not compile custom AI
              font binaries. For ready-to-install typefaces, download our 24 verified local <code>.ttf</code> files (23
              under SIL Open Font License 1.1 or Apache 2.0, 1 personal-use). For deterministic 4K transparent PNGs and
              matched outlines, use the outlined vector studio above.
            </p>
          </div>
          <div className='flex shrink-0 flex-col gap-2 sm:flex-row'>
            <Link
              href='/free-old-fonts-download'
              className='inline-flex min-h-11 items-center justify-center rounded-xl bg-brass px-5 py-3 text-sm font-semibold text-white shadow hover:bg-brass/90'
            >
              Download Free .ttf Fonts →
            </Link>
            <Link
              href='/pricing'
              className='inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-ink'
            >
              $4.99 Pro Export Pass
            </Link>
          </div>
        </div>
      </section>

      <section className='space-y-4'>
        <h2 className='text-2xl font-semibold text-ink'>
          Real Font Glyph Lock + Gemini Materials vs. Raw Prompt Generators
        </h2>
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
                <td className='px-4 py-3'>100% locked to a deterministic real-font glyph reference</td>
                <td className='px-4 py-3'>Frequent typos and warped letters</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Transparent Cutout &amp; True Vector SVG</td>
                <td className='px-4 py-3'>Alpha-matte transparent PNG (2K/4K) + opentype.js outlined &lt;path&gt; SVG</td>
                <td className='px-4 py-3'>Flat JPG/PNG with a messy background or fake &lt;text&gt; SVG</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Material Library</td>
                <td className='px-4 py-3'>6 curated physical presets: gold foil, liquid chrome, distressed print, carved oak &amp; brass, gothic silver, wax seal</td>
                <td className='px-4 py-3'>Unpredictable random styles</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-semibold text-ink'>Custom Font Binaries</td>
                <td className='px-4 py-3'>Not offered — free open-source .ttf downloads instead</td>
                <td className='px-4 py-3'>No guarantee of usable font files</td>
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
        <Link href='/gothic-font-generator'>Gothic font generator</Link>
        <Link href='/tattoo-font-generator'>AI tattoo skin try-on</Link>
        <Link href='/vintage-logo-maker'>Vintage logo &amp; badge maker</Link>
        <Link href='/free-old-fonts-download'>Free .ttf font downloads</Link>
        <Link href='/pricing'>Pricing &amp; Pro Export Pass</Link>
      </nav>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
