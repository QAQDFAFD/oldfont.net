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
      <p>Last updated: 9 December 2026.</p>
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
    </InfoPage>
  )
}
