import type { Metadata } from 'next'
import HomeFontTools from '@/components/tools/HomeFontTools'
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
    answer: 'Yes. Copying all 18 Unicode styles, previewing 50+ fonts, exporting standard PNGs, and downloading 24 TTF fonts are free with no sign-up. Optional Starter Pass ($4.99) and Pro Studio plans unlock 4K transparent PNGs, Vector SVG, thermal tattoo stencils, and extra AI credits.'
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
    <div className='space-y-16 pb-16'>
      <div className='space-y-5 pt-5 sm:space-y-8 sm:pt-8'>
        <section className='space-y-2 text-center'>
          <h1 className='font-gothic text-3xl font-semibold leading-tight text-ink md:text-5xl'>
            Old Font Generator &amp; Vintage AI Typography Studio
          </h1>
          <p className='mx-auto max-w-2xl text-sm text-gray-700 sm:text-base'>
            Type once to copy 18 vintage Unicode styles, preview 50+ historical fonts, or create AI gold-foil effects, tattoo skin try-ons, and Vector SVGs.
          </p>
        </section>
        <HomeFontTools />
      </div>

      {/* Studio & AI Suite Highlights */}
      <section className='rounded-2xl border border-brass/35 bg-gradient-to-br from-parchment/70 to-white p-6 shadow-soft sm:p-8'>
        <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-wider text-brass'>New in OldFont Studio</p>
            <h2 className='mt-1 text-2xl font-semibold text-ink'>AI Effects, Tattoo Skin Try-On &amp; Print-Ready SVG</h2>
            <p className='mt-1 max-w-2xl text-sm text-gray-700'>
              Go beyond basic text boxes: preview tattoos on skin, find vintage fonts from photos, or render 24K gold foil and Vector SVG badges for Etsy &amp; print.
            </p>
          </div>
          <div className='flex flex-wrap gap-2.5'>
            <a href='/ai-font-generator' className='rounded-xl bg-brass px-4 py-2.5 text-xs font-semibold text-white shadow hover:bg-brass/90'>
              Try AI Text Effects
            </a>
            <a href='/tattoo-font-generator' className='rounded-xl border border-brass/40 bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:bg-parchment'>
              Tattoo Skin Try-On
            </a>
            <a href='/pricing' className='rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:bg-parchment'>
              Pro &amp; $4.99 Pass
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className='grid gap-6 md:grid-cols-3'>
        {[
          {
            title: '50+ Old Fonts',
            desc: 'Choose from blackletter, gothic, vintage, medieval, typewriter, and classic English fonts from Google Fonts.',
            font: 'font-unifraktur'
          },
          { 
            title: 'Old Fonts Online', 
            desc: 'The easiest old fonts online generator. No installation, no registration, just type and create.',
            font: 'font-display'
          },
          {
            title: 'Old Font Easy',
            desc: 'Simple, fast, and free old font generator. Type, preview, and copy in seconds.',
            font: 'font-medieval'
          }
        ].map(feature => (
          <div key={feature.title} className='rounded-xl border border-brass/30 bg-white p-6 shadow-soft'>
            <h2 className={`text-xl font-semibold text-ink ${feature.font}`}>{feature.title}</h2>
            <p className='mt-3 text-gray-700'>{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* Why Use Old Font Generator */}
      <section className='rounded-2xl border border-brass/30 bg-gradient-to-br from-parchment/30 to-white p-8 md:p-12'>
        <div className='mx-auto max-w-3xl space-y-8'>
          <div className='text-center'>
            <h2 className='font-cinzel text-3xl font-semibold text-ink'>Why Use Our Old Font Generator?</h2>
            <p className='font-display mt-4 text-lg text-gray-700 italic'>
              OldFont.net is the most user-friendly old fonts online generator. Whether you need an old style font generator for
              wedding invitations, a gothic font generator for gaming channels, or an antique font generator for vintage
              branding, we have you covered.
            </p>
          </div>

          <div className='grid gap-6 md:grid-cols-2'>
            <div className='space-y-3'>
              <h3 className='font-almendra text-xl font-semibold text-ink'>🎨 50+ Font Styles</h3>
              <ul className='space-y-2 text-gray-700'>
                <li>• <span className='font-old-englishish'>Old English</span> - Unifraktur, MedievalSharp, Pirata One</li>
                <li>• <span className='font-texturina'>Gothic</span> - Blackletter, Texturina, Germania One</li>
                <li>• <span className='font-cormorant-unicase'>Vintage</span> - Cormorant Garamond, Almendra, IM Fell</li>
                <li>• <span className='font-typewriter'>Typewriter</span> - Special Elite, monospaced fonts</li>
                <li>• <span className='font-uncial-antiqua'>Medieval</span> - Uncial Antiqua, Grenze Gotisch</li>
              </ul>
            </div>

            <div className='space-y-3'>
              <h3 className='font-gothic text-xl font-semibold text-ink'>✨ Perfect For</h3>
              <ul className='space-y-2 text-gray-700'>
                <li>• Social media bios & posts</li>
                <li>• Logos & branding</li>
                <li>• Tattoo designs & mockups</li>
                <li>• Certificates & invitations</li>
                <li>• Gaming & entertainment</li>
                <li>• Retro website design</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools */}
      <section className='space-y-8'>
        <div className='text-center'>
          <h2 className='font-blackletter text-3xl font-semibold text-ink'>Choose Your Style</h2>
          <p className='font-display mt-2 text-gray-600 italic'>Select the perfect font generator for your project</p>
        </div>
        <div className='grid gap-6 md:grid-cols-3'>
          {[
            {
              href: '/old-font-generator',
              title: 'Old Font Generator',
              desc: '1700s–1940s antique serifs, curved text & Vector SVG studio',
              emoji: '📜',
              font: 'font-old-englishish'
            },
            {
              href: '/old-english-font-generator',
              title: 'Old English Generator',
              desc: 'Blackletter Fraktur copy & paste + medieval phrasing',
              emoji: '🏰',
              font: 'font-unifraktur'
            },
            {
              href: '/tattoo-font-generator',
              title: 'Tattoo Font Generator',
              desc: 'Skin try-on preview, Roman numeral dates & thermal stencil',
              emoji: '🖋️',
              font: 'font-blackletter'
            },
            {
              href: '/gothic-font-generator',
              title: 'Gothic Font Generator',
              desc: 'Dark blackletter, street gothic crests & ornate crosses',
              emoji: '⚔️',
              font: 'font-texturina'
            },
            {
              href: '/calligraphy-font-generator',
              title: 'Calligraphy Generator',
              desc: 'Copperplate signatures, wedding script & transparent SVG',
              emoji: '✒️',
              font: 'font-display'
            },
            {
              href: '/typewriter-font-generator',
              title: 'Typewriter Generator',
              desc: 'Retro mechanical fonts for notes & fine-line tattoos',
              emoji: '⌨️',
              font: 'font-typewriter'
            },
            {
              href: '/ai-font-generator',
              title: 'AI 3D Text Effects',
              desc: '24K gold foil, carved oak, liquid chrome & 1890s letterpress',
              emoji: '✨',
              font: 'font-cinzel'
            },
            {
              href: '/vintage-logo-maker',
              title: 'Vintage Logo Maker',
              desc: 'Heritage badges, wanted posters & Etsy POD crests',
              emoji: '🏛️',
              font: 'font-rye'
            },
            {
              href: '/font-identifier',
              title: 'AI Font Identifier',
              desc: 'Upload a poster or tattoo photo to find free matching fonts',
              emoji: '🔍',
              font: 'font-fell'
            },
            {
              href: '/old-internet-font-generator',
              title: 'Old Internet Fonts',
              desc: 'Comic Sans, Tahoma, Times New Roman & 90s pixel terminals',
              emoji: '💾',
              font: 'font-typewriter'
            },
            {
              href: '/vintage-font-generator',
              title: 'Vintage Serif Studio',
              desc: '1800s editorial serifs for invitations, labels & books',
              emoji: '📖',
              font: 'font-playfair-display'
            },
            {
              href: '/free-old-fonts-download',
              title: '24 Direct TTF Downloads',
              desc: 'Preview live and download verified SIL OFL TTF font files',
              emoji: '📥',
              font: 'font-medieval'
            }
          ].map(tool => (
            <a
              key={tool.href}
              className='group rounded-xl border border-brass/30 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:border-brass/50 hover:shadow-lg'
              href={tool.href}>
              <div className='mb-3 text-4xl'>{tool.emoji}</div>
              <p className={`text-xl font-semibold text-ink group-hover:text-brass ${tool.font}`}>{tool.title}</p>
              <p className='mt-2 text-sm text-gray-700'>{tool.desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Font Categories */}
      <section className='space-y-8'>
        <div className='text-center'>
          <h2 className='font-inknut-antiqua text-3xl font-semibold text-ink'>Popular Font Styles</h2>
          <p className='font-display mt-2 text-gray-600 italic'>Explore our most requested font categories</p>
        </div>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {[
            { title: 'Old School Font Generator', desc: 'Authentic old school fonts for retro and nostalgic designs. Perfect for vintage branding and themed projects.', link: '/old-font-generator', font: 'font-fell' },
            { title: 'Old Times Font Styles', desc: 'Classic serif fonts inspired by traditional typography. Elegant, readable, and timeless for professional designs.', link: '/old-font-generator', font: 'font-crimson-text' },
            { title: 'Antique Font Generator', desc: 'Beautiful antique and vintage fonts for elegant, old-fashioned designs. Perfect for wedding invitations and formal documents.', link: '/free-old-fonts-download', font: 'font-playfair-display' }
          ].map((feature, i) => (
            <a
              key={i}
              href={feature.link}
              className='group rounded-xl border border-brass/30 bg-white p-5 shadow-sm transition hover:border-brass/50 hover:shadow-md'
            >
              <h3 className={`text-lg font-semibold text-ink group-hover:text-brass ${feature.font}`}>{feature.title}</h3>
              <p className='mt-2 text-sm text-gray-600'>{feature.desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className='rounded-2xl border border-brass/30 bg-gradient-to-br from-parchment/30 to-white p-8 md:p-12'>
        <div className='mx-auto max-w-3xl space-y-8'>
          <div className='text-center'>
            <h2 className='text-3xl font-semibold text-ink'>What Is an Old Font Generator?</h2>
            <p className='mt-4 text-lg text-gray-700'>
              A simple online tool that transforms your text with vintage and blackletter-inspired typefaces—no software
              installation required. Our old font easy approach means anyone can create professional vintage text in seconds.
            </p>
          </div>

          <div className='grid gap-6 md:grid-cols-2'>
            <div className='space-y-3'>
              <h3 className='text-xl font-semibold text-ink'>🎨 Font Styles</h3>
              <ul className='space-y-2 text-gray-700'>
                <li>
                  • <strong>Old English</strong> - Heavy blackletter scripts
                </li>
                <li>
                  • <strong>Gothic</strong> - Medieval-inspired ornate fonts
                </li>
                <li>
                  • <strong>Vintage</strong> - Classic elegant serifs
                </li>
                <li>
                  • <strong>Typewriter</strong> - Retro mechanical style
                </li>
              </ul>
            </div>

            <div className='space-y-3'>
              <h3 className='text-xl font-semibold text-ink'>✨ Perfect For</h3>
              <ul className='space-y-2 text-gray-700'>
                <li>• Social media bios & posts</li>
                <li>• Logos & branding</li>
                <li>• Tattoo designs & mockups</li>
                <li>• Certificates & invitations</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className='mx-auto max-w-3xl space-y-6'>
        <h2 className='text-center text-3xl font-semibold text-ink'>Frequently Asked Questions</h2>
        <div className='space-y-4'>
          {faqs.map((faq, i) => (
            <div key={i} className='rounded-lg border border-brass/20 bg-white p-6 shadow-sm'>
              <h3 className='font-semibold text-ink'>{faq.question}</h3>
              <p className='mt-2 text-gray-700'>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
