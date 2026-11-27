import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import HeroLiveReel from '@/components/home/HeroLiveReel'
import IntentQuickBar from '@/components/home/IntentQuickBar'
import KineticTypographyBackdrop from '@/components/home/KineticTypographyBackdrop'
import HomeFontTools from '@/components/tools/HomeFontTools'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import SpotlightCard from '@/components/ui/SpotlightCard'
import { indexableRobots } from '@/lib/seo'
import { applicationSchema, breadcrumbSchema, organizationSchema, websiteSchema, faqSchema } from '@/lib/schema'
import { HOME_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: { absolute: 'Old Font Generator – Vintage Text Copy & Paste, Tattoo Fonts & AI Studio' },
  description:
    'Free old font generator: copy & paste 18 Old English, script & typewriter Unicode styles, preview 50+ vintage fonts, or render AI gold-foil effects, tattoo stencils & Vector SVG.',
  keywords: [
    'old font generator',
    'old fonts online',
    'old fonts generator',
    'old font',
    'old fonts',
    'old style font generator',
    'old font easy',
    'old timey font generator',
    'vintage font generator',
    'gothic font generator',
    'typewriter font generator',
    'tattoo font generator',
    'ai font generator',
    'antique font generator',
    'free font generator',
    'online font generator',
    'vintage text generator',
    'old font poster maker',
    'text poster generator'
  ],
  alternates: {
    canonical: HOME_URL
  },
  robots: indexableRobots,
  openGraph: {
    type: 'website',
    url: HOME_URL,
    siteName: 'OldFont.net',
    locale: 'en_US',
    title: 'Old Font Generator – Vintage Text, Tattoo Fonts & AI Typography Studio',
    description: 'Copy & paste 18 vintage Unicode styles, preview 50+ old fonts, or export 4K transparent PNG, Vector SVG & AI text effects.',
    images: [
      {
        url: '/og/og-image.png',
        width: 1200,
        height: 630,
        alt: 'OldFont.net - Old Font Generator & Vintage AI Studio'
      }
    ]
  }
}

const faqs = [
  {
    question: 'Is OldFont.net free to use?',
    answer: 'Yes. Copying all 18 Unicode styles, previewing 50+ fonts, exporting standard PNGs, getting 5 free daily AI tries (with free email sign-in), and downloading 24 TTF fonts are free. Optional Starter Pass ($4.99) and Pro Studio plans unlock 4K transparent PNGs, Vector SVG, thermal tattoo stencils, and higher AI credit limits.'
  },
  {
    question: 'How do I copy and paste Old English text?',
    answer:
      'Type in the copy box at the top of the page and press Copy under the style you like. The result uses Unicode characters, so it pastes into Instagram, TikTok, Discord, Word and most apps. Support varies by app and device.'
  },
  {
    question: 'What is the difference between copyable text and a font image or SVG?',
    answer:
      'Copyable styles (Old English, script, typewriter, small caps) are special Unicode letters that travel with your text. The 50+ real fonts in OldFont Studio export as PNG images or outlined Vector SVGs for print, tattoos, Cricut, and logos.'
  },
  {
    question: 'Can I download these old fonts?',
    answer: 'Yes. The free old fonts download page hosts 24 direct TTF font downloads with commercial SIL Open Font and Apache license notes.'
  },
  {
    question: 'Can I preview tattoo lettering or render AI 3D gold-foil text?',
    answer:
      'Yes. Visit the Tattoo Font Generator to preview lettering on skin and export thermal transfer stencils, or open the AI Font Generator for 24K gold foil, carved wood, and chrome effects with exact spelling.'
  },
  {
    question: 'Do you have old internet and old computer fonts?',
    answer: 'Yes. The old internet font generator previews Comic Sans, Times New Roman, Tahoma, Verdana and pixel fonts from 90s and early 2000s computers.'
  }
]

const STYLE_DIRECTORY = [
  {
    href: '/old-font-generator',
    code: '01',
    glyph: 'Aa',
    tag: 'Archival Suite',
    title: 'Old Font Generator',
    desc: '1700s–1940s antique serifs, curved text & Vector SVG studio',
    font: 'font-cinzel'
  },
  {
    href: '/old-english-font-generator',
    code: '02',
    glyph: '𝔈𝔫',
    tag: 'Blackletter',
    title: 'Old English Generator',
    desc: 'Blackletter Fraktur copy & paste + medieval phrasing',
    font: 'font-unifraktur'
  },
  {
    href: '/tattoo-font-generator',
    code: '03',
    glyph: '𝔐𝔪',
    tag: 'Skin & Stencil',
    title: 'Tattoo Font Generator',
    desc: 'Skin try-on preview, Roman numeral dates & thermal stencil',
    font: 'font-unifraktur'
  },
  {
    href: '/gothic-font-generator',
    code: '04',
    glyph: '𝔊𝔬',
    tag: 'Textura',
    title: 'Gothic Font Generator',
    desc: 'Dark blackletter, street gothic crests & ornate crosses',
    font: 'font-gothic'
  },
  {
    href: '/calligraphy-font-generator',
    code: '05',
    glyph: '𝒞𝒶',
    tag: 'Script & Nib',
    title: 'Calligraphy Generator',
    desc: 'Copperplate signatures, wedding script & transparent SVG',
    font: 'font-display'
  },
  {
    href: '/typewriter-font-generator',
    code: '06',
    glyph: '1948',
    tag: 'Monospace',
    title: 'Typewriter Generator',
    desc: 'Retro mechanical fonts for notes & fine-line tattoos',
    font: 'font-typewriter'
  },
  {
    href: '/ai-font-generator',
    code: '07',
    glyph: '24K',
    tag: 'DeepSeek AI',
    title: 'AI 3D Text Effects',
    desc: '24K gold foil, carved oak, liquid chrome & 1890s letterpress',
    font: 'font-cinzel'
  },
  {
    href: '/vintage-logo-maker',
    code: '08',
    glyph: 'Est.',
    tag: 'Brand Crests',
    title: 'Vintage Logo Maker',
    desc: 'Heritage badges, wanted posters & Etsy POD crests',
    font: 'font-rye'
  },
  {
    href: '/font-identifier',
    code: '09',
    glyph: 'OCR',
    tag: 'AI Matcher',
    title: 'AI Font Identifier',
    desc: 'Upload a poster or tattoo photo to find free matching fonts',
    font: 'font-display'
  },
  {
    href: '/old-internet-font-generator',
    code: '10',
    glyph: 'C:\\',
    tag: '90s / Y2K',
    title: 'Old Internet Fonts',
    desc: 'Comic Sans, Tahoma, Times New Roman & 90s pixel terminals',
    font: 'font-typewriter'
  },
  {
    href: '/vintage-font-generator',
    code: '11',
    glyph: 'Æ',
    tag: 'Editorial Serif',
    title: 'Vintage Serif Studio',
    desc: '1800s editorial serifs for invitations, labels & books',
    font: 'font-display'
  },
  {
    href: '/free-old-fonts-download',
    code: '12',
    glyph: 'TTF',
    tag: 'SIL OFL Free',
    title: '24 Direct TTF Downloads',
    desc: 'Preview live and download verified SIL OFL TTF font files',
    font: 'font-gothic'
  }
] as const

export default function HomePage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      websiteSchema(),
      organizationSchema(),
      {
        ...applicationSchema({
          name: 'OldFont.net',
          url: HOME_URL,
          description:
            'Free old font generator: type once to copy & paste Old English, old letter script and typewriter text, or preview 50+ gothic, vintage and old internet fonts and save a PNG. No sign-up.'
        }),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        },
        isAccessibleForFree: true
      },
      breadcrumbSchema([{ name: 'Home', url: HOME_URL }]),
      faqSchema(faqs)
    ]
  }

  return (
    <>
      <KineticTypographyBackdrop />

      <div className='relative z-10 space-y-16 pb-20'>
        <div className='space-y-7 pt-6 sm:space-y-8 sm:pt-9'>
          {/* Split Hero: Headline + Intent Navigation on Left, Live Animated Reel on Right (desktop) */}
          <section className='grid gap-6 lg:grid-cols-12 lg:items-center'>
            <div className='space-y-4 text-center lg:col-span-6 lg:text-left'>
              <p className='inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted dark:border-line-dark dark:bg-paper-dark dark:text-muted-dark'>
                <span className='h-1.5 w-1.5 rounded-full bg-brass' />
                Specimen No. 01 · Archival Type Studio
              </p>
              <h1 className='font-gothic text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl xl:text-[2.85rem] dark:text-ink-dark'>
                Old Font Generator &amp; Vintage AI Typography Studio
              </h1>
              <p className='mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-base lg:mx-0 dark:text-muted-dark'>
                Type once to copy 18 vintage Unicode styles, preview 50+ historical fonts, or create AI foil effects, tattoo skin try-ons, and print-ready Vector SVGs.
              </p>
              <IntentQuickBar compact />
            </div>

            <div className='hidden lg:col-span-6 lg:block'>
              <HeroLiveReel />
            </div>
          </section>

          {/* Instant tool right below split hero (above fold on desktop, first interactive element on mobile) */}
          <HomeFontTools
            middleSlot={
              <div className='lg:hidden'>
                <HeroLiveReel />
              </div>
            }
          />
        </div>

        {/* Features Grid */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 240px' }}
            className='grid gap-5 md:grid-cols-3'
          >
            {[
              {
                index: '01',
                title: '50+ Old Fonts',
                desc: 'Choose from blackletter, gothic, vintage, medieval, typewriter, and classic English fonts paired with 24 local TTF files.',
                font: 'font-unifraktur'
              },
              {
                index: '02',
                title: 'Old Fonts Online',
                desc: 'The easiest old fonts online generator. No installation, no registration — type once, compare styles, and export in seconds.',
                font: 'font-display'
              },
              {
                index: '03',
                title: 'Old Font Easy & Pro SVG',
                desc: 'Copy free Unicode lettering for bios immediately, or render outlined Vector SVGs, 4K PNGs, and tattoo transfer stencils.',
                font: 'font-gothic'
              }
            ].map(feature => (
              <SpotlightCard key={feature.title} className='rounded-2xl'>
                <div className='h-full rounded-2xl border border-line bg-white p-6 shadow-soft dark:border-line-dark dark:bg-paper-dark'>
                  <span className='font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-brass'>
                    {feature.index}
                  </span>
                  <h2 className={`mt-2 text-2xl font-semibold text-ink dark:text-ink-dark ${feature.font}`}>
                    {feature.title}
                  </h2>
                  <p className='mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark'>{feature.desc}</p>
                </div>
              </SpotlightCard>
            ))}
          </section>
        </RevealOnScroll>

        {/* Why Use Old Font Generator */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }}
            className='rounded-2xl border border-line bg-white p-7 shadow-soft md:p-10 dark:border-line-dark dark:bg-paper-dark'
          >
            <div className='mx-auto max-w-3xl space-y-8'>
              <div className='border-b border-line pb-6 text-center dark:border-line-dark'>
                <p className='font-mono text-[11px] uppercase tracking-[0.16em] text-brass'>Foundry Capabilities</p>
                <h2 className='font-cinzel mt-2 text-3xl font-semibold text-ink dark:text-ink-dark'>
                  Why Use Our Old Font Generator?
                </h2>
                <p className='font-display mt-3 text-lg italic leading-relaxed text-muted dark:text-muted-dark'>
                  OldFont.net is the most user-friendly old fonts online generator. Whether you need an old style font generator for
                  wedding invitations, a gothic font generator for gaming channels, or an antique font generator for vintage
                  branding, we have you covered.
                </p>
              </div>

              <div className='grid gap-8 md:grid-cols-2'>
                <div className='space-y-3'>
                  <h3 className='font-cinzel text-xl font-semibold text-ink dark:text-ink-dark'>50+ Archival Styles</h3>
                  <ul className='space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                    <li>• <span className='font-unifraktur'>Old English</span> — Unifraktur, MedievalSharp, Pirata One</li>
                    <li>• <span className='font-gothic'>Gothic</span> — Blackletter, Texturina, Germania One</li>
                    <li>• <span className='font-display'>Vintage</span> — Cormorant Garamond, Almendra, IM Fell</li>
                    <li>• <span className='font-typewriter'>Typewriter</span> — Special Elite, monospaced archival type</li>
                    <li>• <span className='font-gothic'>Medieval</span> — Uncial Antiqua, Grenze Gotisch</li>
                  </ul>
                </div>

                <div className='space-y-3'>
                  <h3 className='font-gothic text-xl font-semibold text-ink dark:text-ink-dark'>Built For Creators</h3>
                  <ul className='space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                    <li>• Social media bios &amp; display names (Unicode copy &amp; paste)</li>
                    <li>• Logos, craft brews &amp; heritage brand packaging (Vector SVG)</li>
                    <li>• Tattoo designs, skin try-ons &amp; mirrored thermal stencils</li>
                    <li>• Wedding certificates, invitations &amp; broadsheet posters</li>
                    <li>• Etsy / Shopify print-on-demand apparel graphics</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* Specimen Index Directory */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 680px' }}
            className='space-y-8'
          >
            <div className='text-center'>
              <p className='font-mono text-[11px] uppercase tracking-[0.16em] text-brass'>Catalog · 12 Specialized Studios</p>
              <h2 className='font-unifraktur mt-1 text-3xl font-semibold text-ink dark:text-ink-dark'>
                Choose Your Style
              </h2>
              <p className='font-display mt-2 text-muted italic dark:text-muted-dark'>
                Select a specialized generator, AI workflow, or TTF download collection
              </p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {STYLE_DIRECTORY.map(tool => (
                <SpotlightCard key={tool.href} className='rounded-2xl'>
                  <Link
                    href={tool.href}
                    className='group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-ink/40 dark:border-line-dark dark:bg-paper-dark dark:hover:border-white/30'
                  >
                    <div>
                      <div className='flex items-center justify-between border-b border-line pb-3 dark:border-line-dark'>
                        <span className='font-mono text-[11px] font-semibold tracking-wider text-muted dark:text-muted-dark'>
                          {tool.code} · {tool.tag}
                        </span>
                        <ArrowUpRight className='h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brass' />
                      </div>

                      <div className='mt-4 flex items-baseline gap-3'>
                        <span className={`text-3xl leading-none text-ink transition-colors group-hover:text-brass dark:text-ink-dark ${tool.font}`}>
                          {tool.glyph}
                        </span>
                        <p className='text-lg font-semibold text-ink transition-colors group-hover:text-brass dark:text-ink-dark'>
                          {tool.title}
                        </p>
                      </div>
                      <p className='mt-2.5 text-xs leading-relaxed text-muted dark:text-muted-dark'>
                        {tool.desc}
                      </p>
                    </div>
                    <span
                      aria-hidden='true'
                      className='absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-brass transition-transform duration-300 group-hover:scale-x-100'
                    />
                  </Link>
                </SpotlightCard>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {/* Popular Font Categories */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 280px' }}
            className='space-y-6'
          >
            <div className='text-center'>
              <h2 className='font-cinzel text-3xl font-semibold text-ink dark:text-ink-dark'>
                Popular Font Styles
              </h2>
              <p className='font-display mt-2 text-muted italic dark:text-muted-dark'>
                Explore our most requested historical type categories
              </p>
            </div>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {([
                {
                  title: 'Old School Font Generator',
                  desc: 'Authentic old school fonts for retro and nostalgic designs. Perfect for vintage branding and themed projects.',
                  link: '/old-font-generator',
                  font: 'font-display'
                },
                {
                  title: 'Old Times Font Styles',
                  desc: 'Classic serif fonts inspired by traditional typography. Elegant, readable, and timeless for professional designs.',
                  link: '/old-font-generator',
                  font: 'font-display'
                },
                {
                  title: 'Antique Font Generator',
                  desc: 'Beautiful antique and vintage fonts for elegant, old-fashioned designs. Perfect for wedding invitations and formal documents.',
                  link: '/free-old-fonts-download',
                  font: 'font-cinzel'
                }
              ] as const).map(feature => (
                <Link
                  key={feature.title}
                  href={feature.link}
                  className='group rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-ink/40 dark:border-line-dark dark:bg-paper-dark'
                >
                  <h3 className={`text-lg font-semibold text-ink group-hover:text-brass dark:text-ink-dark ${feature.font}`}>
                    {feature.title}
                  </h3>
                  <p className='mt-2 text-xs leading-relaxed text-muted dark:text-muted-dark'>{feature.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {/* About Section */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 380px' }}
            className='rounded-2xl border border-line bg-white p-7 shadow-soft md:p-10 dark:border-line-dark dark:bg-paper-dark'
          >
            <div className='mx-auto max-w-3xl space-y-6'>
              <div className='text-center'>
                <h2 className='font-display text-3xl font-semibold text-ink dark:text-ink-dark'>
                  What Is an Old Font Generator?
                </h2>
                <p className='mt-3 text-sm leading-relaxed text-muted sm:text-base dark:text-muted-dark'>
                  A browser-based studio that transforms ordinary words into historical Unicode lettering and authentic print-ready typefaces—no software
                  installation required. Create social bios, engraved signage, or commercial SVGs in seconds.
                </p>
              </div>

              <div className='grid gap-6 border-t border-line pt-6 md:grid-cols-2 dark:border-line-dark'>
                <div className='space-y-2.5'>
                  <h3 className='font-mono text-xs font-semibold uppercase tracking-[0.14em] text-brass'>
                    Typographic Periods
                  </h3>
                  <ul className='space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                    <li>• <strong>Old English</strong> — Heavy blackletter Fraktur scripts</li>
                    <li>• <strong>Gothic</strong> — Medieval-inspired ornate display fonts</li>
                    <li>• <strong>Vintage</strong> — 18th &amp; 19th-century high-contrast serifs</li>
                    <li>• <strong>Typewriter</strong> — Mechanical newsprint &amp; ink stamps</li>
                  </ul>
                </div>

                <div className='space-y-2.5'>
                  <h3 className='font-mono text-xs font-semibold uppercase tracking-[0.14em] text-brass'>
                    Production Formats
                  </h3>
                  <ul className='space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                    <li>• Instant Unicode text for social profiles &amp; handles</li>
                    <li>• Standard &amp; 4K Transparent PNG assets</li>
                    <li>• Outlined Vector SVG curves (no installed font needed)</li>
                    <li>• 24 open-source commercial TTF downloads</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* FAQ Section */}
        <RevealOnScroll>
          <section
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 480px' }}
            className='mx-auto max-w-3xl space-y-6'
          >
            <h2 className='font-display text-center text-3xl font-semibold text-ink dark:text-ink-dark'>
              Frequently Asked Questions
            </h2>
            <div className='divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft dark:divide-line-dark dark:border-line-dark dark:bg-paper-dark'>
              {faqs.map((faq, i) => (
                <div key={i} className='p-6'>
                  <h3 className='text-sm font-semibold text-ink sm:text-base dark:text-ink-dark'>{faq.question}</h3>
                  <p className='mt-2 text-sm leading-relaxed text-muted dark:text-muted-dark'>{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </div>
    </>
  )
}
