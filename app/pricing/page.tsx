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
    question: 'Do I have to pay to copy Old English text or export standard PNGs?',
    answer:
      'Never. Copying Unicode text across all 18 styles, previewing 50+ fonts, downloading our 24 hosted TTF files, and exporting standard 2x PNGs remain 100% free with no account required. Free email sign-in also includes 5 free daily AI generations.'
  },
  {
    question: 'Are paid Starter Pass and Pro Studio plans available to buy right now?',
    answer:
      'Paid checkout is temporarily paused while we finalize our subscription billing setup, so no charges are active yet. You can review the planned tiers below and use all free tools plus 5 daily AI credits immediately.'
  },
  {
    question: 'Can I use the free downloadable TTF fonts for commercial projects or Etsy?',
    answer:
      'Yes for 23 of the 24 hosted TTF fonts, which carry the SIL Open Font License (1.1) or Apache License 2.0. Check each font card on the Free Old Fonts Download page for exact license notes.'
  },
  {
    question: 'What will planned Pro Studio and Starter Pass tiers include once billing launches?',
    answer:
      'When paid checkout opens, planned upgrades will add 4K transparent PNG exports, outlined Vector SVGs, mirrored thermal tattoo stencils, higher monthly AI credit allowances, and downloadable Commercial & POD License Certificates.'
  },
  {
    question: 'What is your refund and cancellation policy once paid plans launch?',
    answer:
      'Starter Pass is a one-time non-recurring pass. Subscriptions can be canceled anytime before renewal, and eligible purchases carry a 14-day refund window via Creem. See full details in our Refund & Cancellation Policy (/terms#refunds) or email qaqdfafd@gmail.com.'
  }
]

const POLICY_LINK_CLASS = 'underline underline-offset-4'

function renderFaqAnswer(answer: string) {
  if (!answer.includes('/terms#refunds') && !answer.includes('qaqdfafd@gmail.com')) return answer

  return answer.split(/(\/terms#refunds|qaqdfafd@gmail\.com)/).map((part, index) => {
    if (part === '/terms#refunds') {
      return (
        <Link key={index} href='/terms#refunds' className={POLICY_LINK_CLASS}>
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
    title: 'Pricing & Plans – Free Tools & Upcoming Pro Studio',
    description:
      'Use OldFont.net free with no sign-up for 18 Unicode styles, 50+ fonts, 2x PNGs, and 24 TTF downloads, plus 5 free daily AI tries. Paid Pro plans are launching soon.',
    url,
    keywords: ['oldfont pricing', 'free old font generator', 'ai font studio plans', 'vector svg font studio']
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
        <p className='text-xs font-semibold uppercase tracking-widest text-brass'>Free Today · Paid Plans Launching Soon</p>
        <h1 className='font-display text-3xl font-bold text-ink sm:text-5xl'>
          Free for Everyday Text. Planned Pro Tiers for Print &amp; Brands.
        </h1>
        <p className='text-base text-gray-700 sm:text-lg'>
          Copy 18 Unicode styles, preview 50+ vintage fonts, export standard 2× PNGs, and download 24 TTF files free with no account—plus 5 free daily AI credits with email sign-in while paid billing is finalized.
        </p>
      </header>

      <PricingSection />

      {/* Comparison Matrix */}
      <section className='space-y-4'>
        <h2 className='text-center text-2xl font-semibold text-ink'>Current Free Tier vs. Planned Paid Tiers</h2>
        <div className='overflow-x-auto rounded-2xl border border-brass/30 bg-white'>
          <table className='w-full text-left text-sm text-gray-700'>
            <thead className='bg-parchment/70 text-xs uppercase text-ink'>
              <tr>
                <th className='px-4 py-3'>Capability</th>
                <th className='px-4 py-3'>Free (Active Now)</th>
                <th className='px-4 py-3'>Starter Pass (Planned)</th>
                <th className='px-4 py-3'>Pro Studio (Planned)</th>
                <th className='px-4 py-3'>Studio Max (Planned)</th>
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
                <td className='px-4 py-3'>23 OFL/Apache TTFs free</td>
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
              <p className='mt-2 text-sm text-gray-700'>{renderFaqAnswer(faq.answer)}</p>
            </div>
          ))}
        </div>
      </section>

      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  )
}
