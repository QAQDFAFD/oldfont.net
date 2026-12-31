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
      'Plain-language terms for OldFont.net free typography generators, 2 free daily AI preview renders, Gemini material lettering and tattoo try-on, the $4.99 one-time Pro Export Pass, Creem billing, 14-day refunds, and downloadable TTF font licenses.',
    url
  })

export default function TermsPage() {
  return (
    <InfoPage title='Terms of Use'>
      <p>Last updated: 31 December 2026.</p>
      <p>
        OldFont.net provides free zero-login typography tools (18 Unicode copy-and-paste styles, 50+ web font previews,
        standard 2x PNG exports, and 24 direct <code>.ttf</code> downloads) along with optional AI typography tools that
        include 2 free AI preview renders per day (1K watermarked preview quality) after free email sign-in. The optional
        paid plan shown on the{' '}
        <Link className='underline underline-offset-4' href='/pricing'>pricing page</Link> is the one-time $4.99 Pro
        Export Pass. Paid checkout is currently paused while billing is finalized, so no paid charges are active at this
        time.
      </p>
      <p>
        All tools are provided &ldquo;as is&rdquo; without warranties of uninterrupted availability or identical
        rendering across every app, operating system, or printer.
      </p>
      <p>
        Copy-and-paste results are Unicode characters, not installed font files; some platforms filter or display special
        Unicode characters differently. Exported PNG and SVG artwork is generated for your projects, and you are
        responsible for verifying suitability for tattoos, logos, trademarks, and commercial products. OldFont.net does
        not sell or generate custom font binaries; free open-source <code>.ttf</code> font files are available on the{' '}
        <Link className='underline underline-offset-4' href='/free-old-fonts-download'>Free Old Fonts Download</Link>{' '}
        page.
      </p>
      <p>
        Downloadable <code>.ttf</code> font files listed on the{' '}
        <Link className='underline underline-offset-4' href='/free-old-fonts-download'>Free Old Fonts Download</Link>{' '}
        page remain governed by their respective licenses (SIL Open Font License 1.1, Apache License 2.0, or
        personal-use terms as noted on each card). Always check the license badge before commercial distribution.
      </p>
      <p>
        Do not abuse, scrape at disruptive volume, bypass AI rate limits, or misrepresent OldFont.net as another
        service. These terms are a plain-language statement of site usage and are not formal legal advice.
      </p>
      <h2 id='billing' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Billing &amp; Digital Delivery</h2>
      <p>
        Core OldFont.net tools remain free forever ($0): 18 Unicode copy-and-paste styles, 50+ open-source and system
        font previews, standard 2x PNG exports, direct download of 24 verified local <code>.ttf</code> files (23 under
        SIL Open Font License or Apache License 2.0, plus 1 personal-use font, Old Englishish Regular), and 2 free AI
        preview renders per day (1K watermarked preview quality) after free email sign-in.
      </p>
      <p>
        The only paid plan is the <strong>Pro Export Pass</strong>: a one-time <strong>$4.99</strong> payment (USD) with{' '}
        <strong>zero recurring subscription and zero auto-renewal</strong>. When checkout is active, the Pro Export Pass
        includes:
      </p>
      <ul className='list-disc space-y-2 pl-5'>
        <li>
          <strong>20 HD AI Render Credits</strong> that never expire, covering both 3D Vintage Material Lettering and AI
          Tattoo Skin Try-On via the Gemini image engine. 1 credit = a 2K transparent/high-res render; an optional 2
          credits = a 4K print-ready master.
        </li>
        <li>
          <strong>30-day unlimited deterministic Pro exports</strong>: true Outlined Vector SVG via opentype.js, 4K
          300DPI transparent PNG, and 300DPI mirrored thermal tattoo stencil (PDF &amp; SVG).
        </li>
        <li>
          <strong>Commercial &amp; POD usage rights</strong> for rendered lettering artwork and SIL OFL/Apache font
          outlines, with one personal-use exception: <code>Old Englishish Regular</code> remains personal-use only.
        </li>
      </ul>
      <p>
        Paid checkout is currently paused pending final payment verification while our billing integration is being
        finalized, so no paid charges are active at this time.
      </p>
      <p>
        Once checkout is live, all order payments, invoices, and taxes are handled by <strong>Creem</strong> as Merchant
        of Record. Prices are shown on the{' '}
        <Link className='underline underline-offset-4' href='/pricing'>pricing page</Link> in USD.
      </p>
      <p>
        <strong>100% Instant Digital Fulfillment:</strong> after checkout confirmation, the corresponding oldfont.net
        account receives immediate access to the 20 HD AI Render Credits, 30-day unlimited deterministic Pro exports (4K
        transparent PNG, outlined Vector SVG, and 300DPI mirrored thermal tattoo stencil PDF &amp; SVG), and commercial
        &amp; POD usage rights. No physical goods are shipped.
      </p>
      <h2 id='cancellation' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Cancellation Policy</h2>
      <p>
        The Pro Export Pass is a one-time purchase with <strong>zero auto-renewal</strong> and no recurring subscription,
        so there is no subscription to cancel and no future charges occur after purchase. Your 20 HD AI Render Credits
        never expire, and the 30-day unlimited deterministic Pro export window begins at purchase confirmation.
      </p>
      <p>
        If you have billing questions or need help with your pass, email{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a>.
      </p>
      <h2 id='refunds' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Refund Policy</h2>
      <p>
        We offer a clear <strong>14-Day Refund Policy</strong>. Within 14 days of purchase, if your Pro Export Pass
        credits or deterministic Pro exports have not been materially consumed, or at any time for duplicate charges,
        billing errors, or an unfixable technical failure that makes the service unavailable, you may email{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a> with your
        order email and order ID to request a full refund.
      </p>
      <p>
        Approved refunds are returned via Creem to the original payment method.
      </p>
      <h2 id='support' className='scroll-mt-24 pt-4 text-xl font-semibold text-ink'>Contact &amp; Customer Support</h2>
      <p>
        OldFont.net is operated by an independent operator. For billing, refunds, license questions, and technical
        support, please contact our customer support team by email at{' '}
        <a className='underline underline-offset-4' href='mailto:qaqdfafd@gmail.com'>qaqdfafd@gmail.com</a>. We reply
        within 2 business days on regular weekdays.
      </p>
    </InfoPage>
  )
}
