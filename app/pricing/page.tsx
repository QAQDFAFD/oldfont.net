import { Fragment } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import PricingSection from '@/components/billing/PricingSection'
import { buildToolMetadata } from '@/lib/seo'
import { breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/pricing')

const faqs = [
  {
    question: 'Do I have to pay to copy Old English text, preview fonts, or export standard PNGs?',
    answer:
      'Never. Copying Unicode text across all 18 styles, previewing 50+ fonts, exporting standard 2x PNGs, and downloading our 24 verified local .ttf files are free forever with no account required. Free email sign-in also includes 2 free AI preview renders per day (1K watermarked preview quality with Gemini material lettering and AI tattoo try-on).'
  },
  {
    question: 'Is the $4.99 Pro Export Pass a subscription?',
    answer:
      'No. The Pro Export Pass is a one-time $4.99 payment with zero auto-renewal and zero recurring subscription. It includes 20 HD AI Render Credits that never expire plus 30 days of unlimited deterministic Pro exports: true Outlined Vector SVG via opentype.js, 4K 300DPI transparent PNG, and 300DPI mirrored thermal tattoo stencil (PDF & SVG).'
  },
  {
    question: 'How do AI Render Credits work?',
    answer:
      'Pro Export Pass includes 20 HD AI Render Credits that never expire and cover both 3D Vintage Material Lettering and AI Tattoo Skin Try-On via Gemini. 1 credit = a 2K transparent/high-res render; 2 credits = a 4K print-ready master. Free signed-in visitors get 2 preview renders per day at 1K watermarked preview quality.'
  },
  {
    question: 'Is paid checkout active right now?',
    answer:
      'Paid checkout is temporarily paused while we finalize billing, so no charges are active yet. Everything in the Free tier—including 2 free AI preview renders per day with free email sign-in—works immediately while the $4.99 Pro Export Pass checkout remains paused.'
  },
  {
    question: 'Can I use the downloads or Pro exports for commercial projects, Etsy, or POD?',
    answer:
      'For fonts, 23 of the 24 hosted .ttf files carry SIL Open Font License 1.1 or Apache License 2.0 and are commercial-friendly; Old Englishish Regular is the single personal-use exception. The Pro Export Pass adds commercial & POD usage rights for all rendered lettering artwork and SIL OFL/Apache font outlines, with Old Englishish Regular excluded as the one personal-use exception.'
  },
  {
    question: 'What is your refund and cancellation policy?',
    answer:
      'Because the Pro Export Pass is a one-time purchase with zero auto-renewal, there is no subscription to cancel. Payments are handled by Creem as Merchant of Record with 100% instant digital fulfillment. Eligible purchases carry a 14-day refund window via Creem—see /terms#refunds or email qaqdfafd@gmail.com.'
  }
]

const POLICY_LINK_CLASS = 'underline underline-offset-4'

function renderFaqAnswer(answer: string) {
  if (
    !answer.includes('/terms#refunds') &&
    !answer.includes('/free-old-fonts-download') &&
    !answer.includes('qaqdfafd@gmail.com')
  ) {
    return answer
  }

  return answer
    .split(/(\/terms#refunds|\/free-old-fonts-download|qaqdfafd@gmail\.com)/)
    .map((part, index) => {
      if (part === '/terms#refunds') {
        return (
          <Link key={index} href='/terms#refunds' className={POLICY_LINK_CLASS}>
            {part}
          </Link>
        )
      }
      if (part === '/free-old-fonts-download') {
        return (
          <Link key={index} href='/free-old-fonts-download' className={POLICY_LINK_CLASS}>
            {part}
          </Link>
        )
      }
      if (part === 'qaqdfafd@gmail.com') {
        return (
          <a key={index} href='mailto:qaqdfafd@gmail.com' className={POLICY_LINK_CLASS}>
            {part}
          </a>
        )
      }
      return <Fragment key={index}>{part}</Fragment>
    })
}

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Pricing – Free Forever & $4.99 Pro Export Pass (One-Time)',
    description:
      'OldFont.net is free forever for 18 Unicode styles, 50+ font previews, 2x PNGs, 24 TTF downloads, and 2 free AI preview renders/day. The Pro Export Pass is $4.99 one-time with zero auto-renewal: 20 HD AI Render Credits plus 30-day unlimited outlined SVG, 4K PNG, and thermal stencil exports.',
    url,
    keywords: [
      'oldfont pricing',
      'free old font generator',
      'pro export pass',
      'outlined vector svg font studio',
      'ai tattoo try on pricing'
    ]
  })

export default function PricingPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Pricing', url }
      ]),
      {
        '@type': 'SoftwareApplication',
        name: 'OldFont.net',
        url: HOME_URL,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web Browser',
        description:
          'Browser-based vintage typography studio with 18 Unicode copy-and-paste styles, 50+ curated fonts, 24 local .ttf downloads, Gemini-powered 3D material lettering and AI tattoo skin try-on, opentype.js true outlined vector SVG, 4K transparent PNG, and 300DPI mirrored thermal tattoo stencil exports.',
        offers: [
          {
            '@type': 'Offer',
            name: 'Free',
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            description:
              'Free forever: 18 Unicode copy styles, 50+ font previews, standard 2x PNG exports, 24 local .ttf downloads, and 2 free AI preview renders/day (1K watermarked) with free email sign-in.'
          },
          {
            '@type': 'Offer',
            name: 'Pro Export Pass',
            price: '4.99',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            description:
              'One-time $4.99 payment with zero auto-renewal: 20 never-expiring HD AI Render Credits, 30-day unlimited deterministic outlined vector SVG, 4K 300DPI transparent PNG, 300DPI mirrored thermal tattoo stencil PDF/SVG, and commercial & POD usage rights (Old Englishish Regular personal-use exception).'
          }
        ],
        author: {
          '@type': 'Organization',
          name: 'OldFont.net',
          url: HOME_URL
        }
      },
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-12 pb-16 pt-6'>
      <header className='mx-auto max-w-3xl space-y-3 text-center'>
        <p className='text-xs font-semibold uppercase tracking-widest text-brass'>
          Two Simple Tiers · Billing Paused Pending Final Checkout Test
        </p>
        <h1 className='font-display text-3xl font-bold text-ink sm:text-5xl'>
          Free Forever, or a $4.99 One-Time Pro Export Pass.
        </h1>
        <p className='text-base text-gray-700 sm:text-lg'>
          Copy 18 Unicode styles, preview 50+ vintage fonts, export standard 2x PNGs, download 24 local .ttf files,
          and try 2 free AI preview renders per day with free email sign-in. When checkout opens, the Pro Export Pass
          is $4.99 one-time with zero auto-renewal—20 HD AI Render Credits plus 30 days of unlimited outlined SVG, 4K
          transparent PNG, and 300DPI mirrored thermal tattoo stencil exports.
        </p>
      </header>

      <PricingSection />

      {/* Comparison Matrix */}
      <section className='space-y-4'>
        <h2 className='text-center text-2xl font-semibold text-ink'>Free Forever vs. Pro Export Pass ($4.99 One-Time)</h2>
        <div className='overflow-x-auto rounded-2xl border border-brass/30 bg-white'>
          <table className='w-full text-left text-sm text-gray-700'>
            <thead className='bg-parchment/70 text-xs uppercase text-ink'>
              <tr>
                <th className='px-4 py-3'>Capability</th>
                <th className='px-4 py-3'>Free ($0 Forever)</th>
                <th className='px-4 py-3'>Pro Export Pass ($4.99 One-Time)</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-brass/20'>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>18 Unicode Copy Styles &amp; 50+ Font Previews</td>
                <td className='px-4 py-3'>Unlimited, no account required</td>
                <td className='px-4 py-3'>Unlimited</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Standard 2x PNG Exports</td>
                <td className='px-4 py-3'>Free (lightweight preview resolution)</td>
                <td className='px-4 py-3'>Included</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>24 Local .ttf Font Downloads</td>
                <td className='px-4 py-3'>Free (23 SIL OFL / Apache 2.0, 1 personal-use)</td>
                <td className='px-4 py-3'>Included</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>AI Material Lettering &amp; AI Tattoo Skin Try-On (Gemini)</td>
                <td className='px-4 py-3'>2 free preview renders / day · 1K watermarked (email sign-in)</td>
                <td className='px-4 py-3'>20 HD AI Render Credits, never expire · 1 credit = 2K transparent/high-res · 2 credits = 4K print-ready</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>True Outlined Vector SVG (opentype.js)</td>
                <td className='px-4 py-3'>—</td>
                <td className='px-4 py-3'>Unlimited for 30 days, font-independent &lt;path&gt; outlines</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>4K 300DPI Transparent PNG</td>
                <td className='px-4 py-3'>—</td>
                <td className='px-4 py-3'>Unlimited for 30 days, 3840px wide watermark-free</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>300DPI Mirrored Thermal Tattoo Stencil (PDF &amp; SVG)</td>
                <td className='px-4 py-3'>—</td>
                <td className='px-4 py-3'>Unlimited for 30 days · outline or solid · 3&quot;/4&quot;/5&quot;/6&quot; with ruler</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Commercial &amp; POD Usage Rights</td>
                <td className='px-4 py-3'>23 OFL/Apache .ttf files only (Old Englishish Regular personal-use)</td>
                <td className='px-4 py-3'>Rendered lettering + SIL OFL/Apache outlines (Old Englishish Regular exception)</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Price &amp; Renewal</td>
                <td className='px-4 py-3'>$0 forever</td>
                <td className='px-4 py-3'>$4.99 one-time · zero recurring subscription · zero auto-renewal</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className='space-y-4'>
        <h2 className='text-center text-2xl font-semibold text-ink'>Frequently Asked Questions</h2>
        <div className='grid gap-4 md:grid-cols-2'>
          {faqs.map(faq => (
            <div key={faq.question} className='rounded-xl border border-brass/25 bg-white p-5'>
              <h3 className='font-semibold text-ink'>{faq.question}</h3>
              <p className='mt-2 text-sm text-gray-700'>{renderFaqAnswer(faq.answer)}</p>
            </div>
          ))}
        </div>
      </section>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
