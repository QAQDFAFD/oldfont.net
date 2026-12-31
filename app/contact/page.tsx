import type { Metadata } from 'next'
import Link from 'next/link'
import InfoPage from '@/components/layout/InfoPage'
import { buildToolMetadata } from '@/lib/seo'
import { pageUrl } from '@/lib/site'

const url = pageUrl('/contact')

export const generateMetadata = (): Metadata => ({
  ...buildToolMetadata({
    title: 'Contact & Support Information',
    description:
      'Support availability and documentation links for OldFont.net. A public support email address is not published at this time.',
    url
  }),
  robots: {
    index: false,
    follow: true
  }
})

export default function ContactPage() {
  return (
    <InfoPage title='Contact & Support Information'>
      <p>
        OldFont.net does not currently publish a public support email address, phone number, postal address, or official social media inbox. Please do not send personal information or payment details to any external address claiming to represent OldFont.net.
      </p>
      <p>
        All core font generators, Unicode copy-and-paste styles, 2× PNG exports, and 24 direct <code>.ttf</code> downloads run directly in your browser without requiring support or an account. Paid checkout for the one-time $4.99 Pro Export Pass is currently paused while billing is finalized, so no paid charges are active. Free email sign-in includes 2 free AI preview renders per day.
      </p>
      <p>
        For details on how the tools work, font licenses, and privacy practices, please review{' '}
        <Link className='underline underline-offset-4' href='/about'>About OldFont.net</Link>,{' '}
        <Link className='underline underline-offset-4' href='/free-old-fonts-download'>Font Downloads &amp; Licenses</Link>,{' '}
        <Link className='underline underline-offset-4' href='/privacy'>Privacy Policy</Link>, and{' '}
        <Link className='underline underline-offset-4' href='/terms'>Terms of Use</Link>.
      </p>
    </InfoPage>
  )
}
