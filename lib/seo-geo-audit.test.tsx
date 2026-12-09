import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SiteHeader from '@/components/layout/SiteHeader'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import FontDownloadCatalog from '@/components/tools/FontDownloadCatalog'
import {
  applicationSchema,
  breadcrumbSchema,
  faqSchema,
  fontCollectionSchema,
  organizationSchema,
  websiteSchema
} from '@/lib/schema'
import { HOME_URL } from '@/lib/site'
import sitemap from '@/app/sitemap'
import { metadata as homeMetadata } from '@/app/page'
import { generateMetadata as oldFontMeta } from '@/app/old-font-generator/page'
import { generateMetadata as oldEnglishMeta } from '@/app/old-english-font-generator/page'
import { generateMetadata as typewriterMeta } from '@/app/typewriter-font-generator/page'
import { generateMetadata as oldInternetMeta } from '@/app/old-internet-font-generator/page'
import { generateMetadata as downloadMeta } from '@/app/free-old-fonts-download/page'
import { generateMetadata as contactMeta } from '@/app/contact/page'
import { metadata as accountMetadata } from '@/app/account/page'

vi.mock('next/navigation', () => ({
  usePathname: () => '/'
}))

vi.mock('@/lib/fonts', () => ({
  fontOptions: [{ id: 'unifraktur', label: 'Old English', fontFamily: 'serif' }],
  studioFontVariables: 'mock-studio-fonts',
  coreFontVariables: 'mock-core-fonts',
  fontVariables: 'mock-core-fonts mock-studio-fonts'
}))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const BRAND_SUFFIX = ' | OldFont.net'

describe('SEO, Schema & Zero-Regression Guardrails', () => {
  it('emits clean JSON-LD nodes without nested @context or invalid schema categories', () => {
    const nodes = [
      websiteSchema(),
      organizationSchema(),
      applicationSchema({ name: 'Test Tool', url: HOME_URL, description: 'Test description' }),
      breadcrumbSchema([{ name: 'Home', url: HOME_URL }]),
      faqSchema([{ question: 'Q?', answer: 'A.' }]),
      fontCollectionSchema({
        name: 'Fonts',
        description: 'Desc',
        url: `${HOME_URL}/free-old-fonts-download`,
        items: [{ name: 'UnifrakturCook', description: 'Blackletter', fileFormat: 'TTF' }]
      })
    ]

    for (const node of nodes) {
      expect(node).not.toHaveProperty('@context')
      expect(node).not.toHaveProperty('aggregateRating')
      expect(node).not.toHaveProperty('review')
    }

    const org = organizationSchema()
    expect(org.logo).toEqual({
      '@type': 'ImageObject',
      url: 'https://oldfont.net/icon-512.png',
      width: 512,
      height: 512
    })
    expect(org).not.toHaveProperty('contactPoint')

    const app = applicationSchema({ name: 'Test', url: HOME_URL, description: 'Desc' })
    expect(app.applicationCategory).toBe('DesignApplication')
    expect(app.isAccessibleForFree).toBe(true)
    expect(app.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'USD' })

    const collection = fontCollectionSchema({
      name: 'Fonts',
      description: 'Desc',
      url: `${HOME_URL}/free-old-fonts-download`,
      items: [{ name: 'UnifrakturCook', description: 'Blackletter', fileFormat: 'TTF' }]
    })
    const firstItem = (
      collection.mainEntity as { itemListElement: Array<{ item: Record<string, unknown> }> }
    ).itemListElement[0].item
    expect(firstItem.applicationCategory).toBe('DesignApplication')
  })

  it('renders all core generator routes in SSR SiteHeader HTML and omits anonymous /account links', () => {
    const { container } = render(<SiteHeader />)
    const hrefs = Array.from(container.querySelectorAll('a')).map(a => a.getAttribute('href'))

    const requiredCoreRoutes = [
      '/old-font-generator',
      '/old-english-font-generator',
      '/typewriter-font-generator',
      '/old-internet-font-generator',
      '/vintage-font-generator',
      '/retro-font-generator',
      '/gothic-font-generator',
      '/calligraphy-font-generator',
      '/tattoo-font-generator',
      '/free-old-fonts-download'
    ]
    for (const route of requiredCoreRoutes) {
      expect(hrefs).toContain(route)
    }
    expect(hrefs).not.toContain('/account')
  })

  it('renders RevealOnScroll content immediately visible without opacity-0', () => {
    const { container } = render(
      <RevealOnScroll>
        <section>Visible SEO Content</section>
      </RevealOnScroll>
    )
    expect(container.innerHTML).not.toContain('opacity-0')
    expect(container.textContent).toContain('Visible SEO Content')
  })

  it('preserves concise intent-aligned titles and protects /old-internet-font-generator unchanged', () => {
    const homeTitle = (homeMetadata.title as { absolute: string }).absolute
    expect(homeTitle).toContain('Old Font Generator')
    expect(homeTitle).toContain('Old English')
    expect(homeTitle.length).toBeLessThanOrEqual(65)

    const oldFontTitle = String(oldFontMeta().title)
    expect(oldFontTitle.startsWith('Old Font Generator')).toBe(true)
    expect((oldFontTitle + BRAND_SUFFIX).length).toBeLessThanOrEqual(65)

    const oldEnglishTitle = String(oldEnglishMeta().title)
    expect(oldEnglishTitle.startsWith('Old English Font Generator')).toBe(true)
    expect((oldEnglishTitle + BRAND_SUFFIX).length).toBeLessThanOrEqual(65)

    const typewriterTitle = String(typewriterMeta().title)
    expect(typewriterTitle.startsWith('Typewriter Font Generator')).toBe(true)
    expect((typewriterTitle + BRAND_SUFFIX).length).toBeLessThanOrEqual(65)

    const downloadTitle = String(downloadMeta().title)
    expect(downloadTitle).toContain('Antique TTF')
    expect((downloadTitle + BRAND_SUFFIX).length).toBeLessThanOrEqual(68)

    // Zero-regression guardrail for /old-internet-font-generator
    const oldInternet = oldInternetMeta()
    expect(oldInternet.title).toBe('Old Internet Font Generator – Copy & Paste 90s Text (Free)')
    expect(oldInternet.description).toBe(
      'Free old internet font generator to copy and paste Comic Sans, Times New Roman, Tahoma, Verdana and pixel text for a 90s homepage or chat name. Save a PNG. No sign-up.'
    )
  })

  it('marks /contact noindex,follow and excludes /contact and /account from sitemap', () => {
    const contact = contactMeta()
    expect(contact.robots).toEqual({ index: false, follow: true })

    expect(accountMetadata.alternates?.canonical).toBe('https://oldfont.net/account')
    expect(accountMetadata.openGraph?.url).toBe('https://oldfont.net/account')
    expect(accountMetadata.robots).toEqual({ index: false, follow: false })

    const urls = sitemap().map(entry => entry.url)
    expect(urls).not.toContain('https://oldfont.net/contact')
    expect(urls).not.toContain('https://oldfont.net/account')
    expect(urls).toContain('https://oldfont.net')
    expect(urls).toContain('https://oldfont.net/old-internet-font-generator')
    expect(urls).toContain('https://oldfont.net/retro-font-generator')
  })

  it('renders 24 direct TTF downloads without parameterized /ai-font-generator? links or 24 eager font vars', () => {
    const { container } = render(<FontDownloadCatalog />)
    const ttfLinks = Array.from(container.querySelectorAll('a[href^="/fonts/"]'))
    expect(ttfLinks.length).toBe(24)

    const paramAiLinks = Array.from(container.querySelectorAll('a[href*="/ai-font-generator?"]'))
    expect(paramAiLinks.length).toBe(0)

    expect(container.innerHTML).not.toContain('var(--font-')
  })
})
