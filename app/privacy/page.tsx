import type { Metadata } from 'next'
import InfoPage from '@/components/layout/InfoPage'
import { buildToolMetadata } from '@/lib/seo'
import { pageUrl } from '@/lib/site'

const url = pageUrl('/privacy')

export const generateMetadata = (): Metadata =>
  buildToolMetadata({
    title: 'Privacy Policy',
    description:
      'How OldFont.net handles local browser typography tools, optional email sign-in cookies, Gemini and DeepSeek AI requests, analytics, and hosting logs.',
    url
  })

export default function PrivacyPage() {
  return (
    <InfoPage title='Privacy Policy'>
      <p>Last updated: 31 December 2026.</p>
      <h2 className='pt-2 text-xl font-semibold text-ink'>Local Browser Tools (No Sign-Up Required)</h2>
      <p>
        Core font tools—including all 18 Unicode copy-and-paste styles, live font previews, standard 2× PNG exports, and the 24 direct <code>.ttf</code> downloads—run locally in your browser without requiring an account or email address. Text you type into the Unicode box or standard Font Studio preview is converted and rendered on your device, and saved studio drafts are stored locally in your browser&apos;s <code>localStorage</code>.
      </p>
      <h2 className='pt-2 text-xl font-semibold text-ink'>Optional Email Sign-In &amp; AI Processing</h2>
      <p>
        Optional AI features (AI Text Effects, Era Copywriter, Tattoo Skin Try-On, Vintage Logo AI Director, and AI Font Identifier) require a free email sign-in to enforce the 2-free-AI-preview-renders-per-day quota and protect our API from automated abuse. When you sign in, OldFont.net sets a signed HTTP-only session cookie containing your email address and daily quota tracking.
      </p>
      <p>
        When you submit a text prompt, style clue, glyph reference, or uploaded body photo to an optional AI endpoint (<code>/api/ai/*</code>), that request is sent to our server and forwarded to the configured AI provider—Gemini for 3D material lettering and AI tattoo try-on, or DeepSeek for text-only helpers—strictly to generate your requested typography output. Server-side API keys are never exposed to the browser. Avoid uploading sensitive personal photos or confidential data to AI tools.
      </p>
      <h2 className='pt-2 text-xl font-semibold text-ink'>Analytics</h2>
      <p>
        If a Google Analytics measurement ID is configured for a deployment, the site can record anonymized tool interaction events (such as copy, PNG export, or font download clicks) including the page path, style identifier, and output type—without recording the words you typed. Google signals are disabled in the snippet. When no measurement ID is configured, no Google Analytics script is loaded.
      </p>
      <h2 className='pt-2 text-xl font-semibold text-ink'>Hosting &amp; Fonts</h2>
      <p>
        OldFont.net is hosted on Vercel, which may maintain standard server access logs (such as IP address, user agent, and requested URL) for security and reliability. Bundled preview fonts are self-hosted at build time, and system fonts such as Times New Roman or Comic Sans are rendered directly from your device. OldFont.net does not sell personal information.
      </p>
    </InfoPage>
  )
}
