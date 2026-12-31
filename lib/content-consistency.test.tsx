import fs from 'node:fs'
import path from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import SiteHeader from '@/components/layout/SiteHeader'
import sitemap from '@/app/sitemap'

vi.mock('next/navigation', () => ({
  usePathname: () => '/'
}))

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), 'utf8')

const pricingSource = read('app/pricing/page.tsx')
const termsSource = read('app/terms/page.tsx')
const aiSource = read('app/ai-font-generator/page.tsx')
const aboutSource = read('app/about/page.tsx')
const llmsSource = read('public/llms.txt')
const billingSource = read('lib/billing.ts')

describe('v2.0 two-tier pricing & zero false AI TTF/OTF promise', () => {
  it('keeps PAYMENTS_TEMPORARILY_PAUSED = true and strictly removes old subscription tiers', () => {
    expect(billingSource).toContain('PAYMENTS_TEMPORARILY_PAUSED = true')
    expect(billingSource).not.toMatch(/PAYMENTS_TEMPORARILY_PAUSED\s*=\s*false/)
    for (const legacy of ['Pro Studio', 'Studio Max', 'Starter Pass', '7-Day Pass', '7-day pass', '$69', '$199']) {
      expect(billingSource).not.toContain(legacy)
      expect(pricingSource).not.toContain(legacy)
      expect(termsSource).not.toContain(legacy)
      expect(llmsSource).not.toContain(legacy)
    }
  })

  it('removes all AI installable .ttf/.otf promises across pricing, terms, about, llms and AI studio', () => {
    const sources = { pricingSource, termsSource, aiSource, aboutSource, llmsSource }
    for (const [name, source] of Object.entries(sources)) {
      expect(source, name).not.toMatch(/custom installable/i)
      expect(source, name).not.toMatch(/installable AI/i)
      expect(source, name).not.toMatch(/installable \.ttf/i)
      expect(source, name).not.toMatch(/TTF\/OTF font/i)
      expect(source, name).not.toMatch(/custom AI .*font compiler/i)
      expect(source, name).not.toMatch(/up to 5 custom/i)
    }
    expect(aiSource).not.toContain('Need a Custom Installable .TTF Font Package?')
    expect(aiSource).not.toContain('Studio / POD Max Roadmap')
  })

  it('aligns pricing with Free ($0 forever) and the $4.99 one-time Pro Export Pass', () => {
    for (const token of [
      'Free',
      '$0 forever',
      'Pro Export Pass',
      '$4.99',
      'zero auto-renewal',
      '20 HD AI Render Credits',
      'never expire',
      '2 free AI preview renders',
      'Outlined Vector SVG',
      'opentype.js',
      '4K 300DPI transparent PNG',
      '300DPI mirrored thermal tattoo stencil',
      'Old Englishish Regular',
      'Creem',
      '14-day refund',
      '/terms#refunds',
      'qaqdfafd@gmail.com'
    ]) {
      expect(pricingSource, token).toContain(token)
    }
    expect(pricingSource).toContain('faqSchema')
    expect(pricingSource).toContain('SoftwareApplication')
    expect(pricingSource).not.toContain('aggregateRating')
  })

  it('aligns terms #billing/#cancellation/#refunds with the two-tier model and updated date', () => {
    expect(termsSource).toContain('Last updated: 31 December 2026')
    for (const token of [
      'id=\'billing\'',
      'id=\'cancellation\'',
      'id=\'refunds\'',
      'Pro Export Pass',
      '$4.99',
      'zero recurring subscription and zero auto-renewal',
      '20 HD AI Render Credits',
      '30-day unlimited deterministic Pro exports',
      'Creem',
      '100% Instant Digital Fulfillment',
      '14-Day Refund Policy',
      'qaqdfafd@gmail.com',
      'Old Englishish Regular'
    ]) {
      expect(termsSource, token).toContain(token)
    }
    expect(aboutSource).toContain('Gemini')
    expect(aboutSource).toContain('opentype.js')
    expect(aboutSource).not.toMatch(/5 free daily/i)
  })

  it('keeps llms.txt synced with 2-tier pricing, Gemini + opentype.js engine and 18 canonical URLs', () => {
    for (const token of [
      'Gemini',
      'gemini-nano-banana-2.1',
      'opentype.js',
      'Pro Export Pass',
      '$4.99 one-time',
      'zero auto-renewal',
      '20 HD AI Render Credits',
      '2 free AI preview renders/day',
      'PAYMENTS_TEMPORARILY_PAUSED = true',
      'Creem',
      '14-day refund'
    ]) {
      expect(llmsSource, token).toContain(token)
    }
    const mainPageSection = llmsSource.split('## Main Indexable Pages')[1].split('## Notes')[0]
    const urls = mainPageSection.match(/https:\/\/oldfont\.net[^\s]*/g) ?? []
    expect(urls).toHaveLength(18)
    expect(urls).not.toContain('https://oldfont.net/contact')
  })
})

describe('zero-regression SEO guardrails (v2.0)', () => {
  it('keeps sitemap at exactly 18 URLs and excludes /contact', () => {
    const urls = sitemap().map(entry => entry.url)
    expect(urls).toHaveLength(18)
    expect(urls).not.toContain('https://oldfont.net/contact')
    expect(urls).not.toContain('https://oldfont.net/account')
  })

  it('keeps 15 SSR header links, Old English homepage title/H1 and no opacity-0 SEO blocks', () => {
    const { container } = render(<SiteHeader />)
    const anchors = container.querySelectorAll('a')
    expect(anchors.length).toBe(15)
    const home = read('app/page.tsx')
    expect(home).toContain('Old Font Generator – Old English &amp; Vintage Text')
    expect(home).toContain('Old Font Generator – Old English &amp; Vintage Text')
    expect(home).not.toContain('opacity-0')
  })

  it('preserves /old-internet-font-generator title, H1 and first-screen tool layout order', () => {
    const source = read('app/old-internet-font-generator/page.tsx')
    expect(source).toContain("title: 'Old Internet Font Generator – Copy & Paste 90s Text (Free)'")
    expect(source).toContain("Old Internet Font Generator – Copy &amp; Paste 90s Text (Free)")
    const toolIndex = source.indexOf('<FontGeneratorTool')
    const proLinkIndex = source.indexOf('<ProStudioLinkLine')
    expect(toolIndex).toBeGreaterThan(-1)
    expect(proLinkIndex).toBeGreaterThan(toolIndex)
  })

  it('contains no crawlable /ai-font-generator?font= query links and no static opentype/@google/genai imports on info/home pages', () => {
    const files = [
      'app/page.tsx',
      'app/old-english-font-generator/page.tsx',
      'app/gothic-font-generator/page.tsx',
      'app/tattoo-font-generator/page.tsx',
      'app/ai-font-generator/page.tsx',
      'app/pricing/page.tsx',
      'app/terms/page.tsx',
      'app/about/page.tsx',
      'app/privacy/page.tsx'
    ]
    for (const file of files) {
      const source = read(file)
      expect(source, file).not.toMatch(/ai-font-generator\?font=/)
      expect(source, file).not.toMatch(/from ['"]opentype\.js['"]/)
      expect(source, file).not.toMatch(/from ['"]@google\/genai['"]/)
    }
    const controls = read('components/tools/FontControls.tsx')
    expect(controls).not.toContain('/ai-font-generator?')
  })

  it('uses clean canonical links without ?font= query params in Old English content', () => {
    const oldEnglish = read('app/old-english-font-generator/page.tsx')
    expect(oldEnglish).toContain("href='/tattoo-font-generator'")
    expect(oldEnglish).toContain("href='/ai-font-generator'")
    expect(oldEnglish).toContain('old english tattoo font')
    expect(oldEnglish).toContain('old english font text generator copy and paste')
    expect(oldEnglish).not.toMatch(/\?font=/)
  })

  it('adds a single restrained Pro Lettering Studio link below tools on free traffic pages', () => {
    for (const file of [
      'app/old-internet-font-generator/page.tsx',
      'app/typewriter-font-generator/page.tsx',
      'app/retro-font-generator/page.tsx',
      'app/vintage-font-generator/page.tsx',
      'app/old-font-generator/page.tsx',
      'app/calligraphy-font-generator/page.tsx'
    ]) {
      const source = read(file)
      expect(source.match(/<ProStudioLinkLine/g), file).toHaveLength(1)
    }
    const line = read('components/studio/ProStudioLinkLine.tsx')
    expect(line).toContain('Need 4K transparent Gold Foil artwork, outlined Vector SVG, or a mirrored Tattoo Stencil?')
    expect(line).toContain("href='/ai-font-generator'")
  })

  it('adds lazy gallery strips with explicit dimensions on the four high-CPC studio pages', () => {
    for (const file of [
      'app/old-english-font-generator/page.tsx',
      'app/gothic-font-generator/page.tsx',
      'app/ai-font-generator/page.tsx',
      'app/tattoo-font-generator/page.tsx'
    ]) {
      expect(read(file), file).toContain('FinishedWorkGallery')
    }
    const gallery = read('components/studio/FinishedWorkGallery.tsx')
    expect(gallery).toContain('loading=\'lazy\'')
    expect(gallery).toContain('width={item.width}')
    expect(gallery).toContain('height={item.height}')
  })
})
