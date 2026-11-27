import type { Metadata } from 'next'
import Link from 'next/link'
import PricingSection from '@/components/billing/PricingSection'
import { buildToolMetadata } from '@/lib/seo'
import { breadcrumbSchema, faqSchema } from '@/lib/schema'
import { HOME_URL, pageUrl } from '@/lib/site'

const url = pageUrl('/pricing')

const faqs = [
  {
    question: 'Do I have to pay to copy Old English text or export standard PNGs?',
    answer:
      'Never. Copying Unicode text across all 18 styles, previewing 50+ fonts, downloading our 24 hosted TTF files, and exporting standard PNGs remain 100% free with no account required. Plus, you get 5 free daily AI generations with free email sign-in.'
  },
  {
    question: 'What is the difference between the $4.99 Starter Pass and Pro Studio?',
    answer:
      'The Starter Pass is a one-time $4.99 purchase with zero recurring billing—ideal for a tattoo stencil, wedding invitation, or one-off logo. Pro Studio ($9.99/mo or $69/yr) gives unlimited 4K/Vector exports, 300 monthly AI credits, cloud drafts, and commercial POD certificates.'
  },
  {
    question: 'Can I use Pro & Studio exports on Etsy, Shopify, or Printful?',
    answer:
      'Yes. Both Pro Studio and Studio / POD Max include a downloadable Commercial & Print-on-Demand License Certificate covering apparel, mugs, stickers, logos, and client design work.'
  },
  {
    question: 'Can I cancel my monthly or annual subscription anytime?',
    answer:
      'Yes. Manage or cancel your subscription in one click from your Account billing portal at any time—no hidden lock-in.'
  }
]

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Pricing – Free Tools, $4.99 Starter Pass & Pro AI Typography Studio',
    description:
      'Start free forever or upgrade to OldFont Studio Pro ($5.75/mo billed annually) or $4.99 one-time Starter Pass for 4K transparent PNGs, Vector SVGs, Tattoo Stencils & AI text effects.',
    url,
    keywords: ['oldfont pricing', 'vector svg font generator pro', 'commercial pod font license', 'ai font studio pricing']
  })

export default function PricingPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([
        { name: 'Home', url: HOME_URL },
        { name: 'Pricing', url }
      ]),
      faqSchema(faqs)
    ]
  }

  return (
    <div className='space-y-12 pb-16 pt-6'>
      <header className='mx-auto max-w-3xl space-y-3 text-center'>
        <p className='text-xs font-semibold uppercase tracking-widest text-brass'>Simple, Transparent Pricing</p>
        <h1 className='font-display text-3xl font-bold text-ink sm:text-5xl'>
          Free for Everyday Text. Pro for Print, Tattoos &amp; Brands.
        </h1>
        <p className='text-base text-gray-700 sm:text-lg'>
          Keep copying Unicode fonts and exporting standard PNGs for free—or unlock 4K transparent PNGs, outlined Vector SVGs, thermal tattoo stencils, AI textures, and commercial POD licensing.
        </p>
      </header>

      <PricingSection />

      {/* Comparison Matrix */}
      <section className='space-y-4'>
        <h2 className='text-center text-2xl font-semibold text-ink'>Plan Comparison</h2>
        <div className='overflow-x-auto rounded-2xl border border-brass/30 bg-white'>
          <table className='w-full text-left text-sm text-gray-700'>
            <thead className='bg-parchment/70 text-xs uppercase text-ink'>
              <tr>
                <th className='px-4 py-3'>Capability</th>
                <th className='px-4 py-3'>Free</th>
                <th className='px-4 py-3'>Starter Pass ($4.99 once)</th>
                <th className='px-4 py-3'>Pro Studio ($5.75/mo yr)</th>
                <th className='px-4 py-3'>Studio Max ($16.58/mo yr)</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-brass/20'>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>18 Unicode Copy Styles &amp; 50+ Web Fonts</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>4K Transparent PNG Exports</td>
                <td className='px-4 py-3'>Standard 2x Solid</td>
                <td className='px-4 py-3'>7 Days Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited + Bulk</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Outlined Vector SVG (Cricut / AI)</td>
                <td className='px-4 py-3'>—</td>
                <td className='px-4 py-3'>7 Days Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Tattoo Mirrored Thermal Stencil</td>
                <td className='px-4 py-3'>Preview only</td>
                <td className='px-4 py-3'>Included</td>
                <td className='px-4 py-3'>Unlimited</td>
                <td className='px-4 py-3'>Unlimited</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>AI Text Effects, Skin Try-On &amp; Font Finder</td>
                <td className='px-4 py-3'>5 credits / day (free sign-in)</td>
                <td className='px-4 py-3'>50 credits (never expire)</td>
                <td className='px-4 py-3'>300 credits / mo</td>
                <td className='px-4 py-3'>1,200 credits / mo</td>
              </tr>
              <tr>
                <td className='px-4 py-3 font-medium text-ink'>Commercial &amp; Etsy / POD Certificate</td>
                <td className='px-4 py-3'>Personal use</td>
                <td className='px-4 py-3'>Single project</td>
                <td className='px-4 py-3'>Full Commercial + POD</td>
                <td className='px-4 py-3'>Extended POD &amp; Client Rights</td>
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
              <p className='mt-2 text-sm text-gray-700'>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <div className='text-center text-sm text-gray-600'>
        Already subscribed? Visit your <Link href='/account' className='font-semibold text-brass underline'>Account &amp; Saved Drafts</Link>.
      </div>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
