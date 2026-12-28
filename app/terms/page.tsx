import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/layout/InfoPage'
import { buildToolMetadata } from '@/lib/seo'
import { pageUrl } from '@/lib/site'

const url = pageUrl('/terms')

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Terms of Use',
    description:
      'Plain-language terms for OldFont.net free typography generators, optional AI daily quota, PNG exports, and downloadable TTF fonts.',
    url
  })

export default function TermsPage() {
  return (
    <InfoPage title='Terms of Use'>
      <p>Last updated: 28 December 2026.</p>
      <p>
        OldFont.net provides free zero-login typography tools (Unicode copy-and-paste styles, web font previews, standard 2× PNG exports, and 24 direct <code>.ttf</code> downloads) along with optional AI typography tools that offer 5 free daily generations after free email sign-in. Paid subscription plans shown on the{' '}
        <Link className='underline underline-offset-4' href='/pricing'>pricing page</Link> are currently paused while billing is finalized, so no paid charges are active at this time.
      </p>
      <p>
        All tools are provided &ldquo;as is&rdquo; without warranties of uninterrupted availability or identical rendering across every app, operating system, or printer.
      </p>
      <p>
        Copy-and-paste results are Unicode characters, not installed font files; some platforms filter or display special Unicode characters differently. Exported PNG and SVG artwork is generated for your projects, and you are responsible for verifying suitability for tattoos, logos, trademarks, and commercial products.
      </p>
      <p>
        Downloadable <code>.ttf</code> font files listed on the{' '}
        <Link className='underline underline-offset-4' href='/free-old-fonts-download'>Free Old Fonts Download</Link>{' '}
        page remain governed by their respective licenses (SIL Open Font License 1.1, Apache License 2.0, or personal-use terms as noted on each card). Always check the license badge before commercial distribution.
      </p>
      <p>
        Do not abuse, scrape at disruptive volume, bypass AI rate limits, or misrepresent OldFont.net as another service. These terms are a plain-language statement of site usage and are not formal legal advice.
      </p>
      <h2 id='billing' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Billing &amp; Digital Delivery</h2>
      <p>
        Core OldFont.net tools remain free: 18 Unicode copy-and-paste styles, 50+ open-source and system font previews, standard 2× PNG exports, 24 open-source or licensed <code>.ttf</code> downloads, and 5 free AI tries per day after free email sign-in.
      </p>
      <p>
        Paid plans include the Starter Pass (one-time $4.99 / 7-day pass with no auto-renewal) and the Pro Studio and Studio / POD Max annual or monthly subscriptions. Paid checkout is currently paused pending payment verification while our billing integration is being finalized, so no paid charges are active at this time.
      </p>
      <p>
        Once paid plans are live, all order payments, invoices, and taxes are handled by <strong>Creem</strong> as Merchant of Record. Prices are shown on the{' '}
        <Link className='underline underline-offset-4' href='/pricing'>pricing page</Link> in USD.
      </p>
      <p>
        <strong>100% Instant Digital Fulfillment:</strong> after checkout confirmation, the corresponding oldfont.net account receives immediate access to 4K transparent PNG exports, outlined Vector SVG files, mirrored thermal tattoo transfer templates, AI credits, and the commercial &amp; POD license certificate. No physical goods are shipped.
      </p>
      <h2 id='cancellation' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Cancellation Policy</h2>
      <p>
        Subscription plans (Pro Studio and Studio Max) support <strong>Cancel Anytime</strong> with no cancellation fee. You can cancel through the billing management entry before the next renewal or by emailing{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a>. After cancellation, all benefits for the current paid period remain available until the end of that period, and no further charges occur.
      </p>
      <p>
        The Starter Pass is a one-time purchased pass (7-day validity with 50 non-expiring AI credits) with <strong>no auto-renewal</strong>.
      </p>
      <h2 id='refunds' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Refund Policy</h2>
      <p>
        We offer a clear <strong>14-Day Refund Policy</strong>. Within 14 days of purchase, if the purchased AI credits or bulk commercial export benefits have not been materially consumed, or at any time for duplicate charges, billing errors, or an unfixable technical failure that makes the service unavailable, you may email{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a> with your order email and order ID to request a full refund.
      </p>
      <p>
        Approved refunds are returned via Creem to the original payment method.
      </p>
      <h2 id='support' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Contact &amp; Customer Support</h2>
      <p>
        OldFont.net is operated by an independent operator. For billing, cancellations, refunds, license questions, and technical support, please contact our customer support team by email at{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a>. We reply within 2 business days on regular weekdays.
      </p>
    </InfoPage>
  )
}
