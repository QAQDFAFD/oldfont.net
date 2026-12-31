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
const pricingSectionSource = read('components/billing/PricingSection.tsx')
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
      'Free Forever',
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
    expect(pricingSectionSource).toContain('PRICING_PLANS')
    expect(billingSource).toContain("id: 'pro'")
    expect(pricingSectionSource).toContain('One-Time · Zero Auto-Renewal')
    expect(pricingSectionSource).toContain('md:grid-cols-2')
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

  it('adds lazy finished-work galleries / 3-card upgrade strips with explicit dimensions on high-CPC pages', () => {
    for (const file of ['app/ai-font-generator/page.tsx', 'app/tattoo-font-generator/page.tsx']) {
      expect(read(file), file).toContain('FinishedWorkGallery')
    }
    for (const file of ['app/old-english-font-generator/page.tsx', 'app/gothic-font-generator/page.tsx']) {
      const source = read(file)
      expect(source, file).toContain('StudioUpgradeStrip')
      expect(source, file).not.toContain('FinishedWorkGallery')
    }
    const gallery = read('components/studio/FinishedWorkGallery.tsx')
    expect(gallery).toContain("loading='lazy'")
    expect(gallery).toContain('width={item.width}')
    expect(gallery).toContain('height={item.height}')
    const strip = read('components/studio/StudioUpgradeStrip.tsx')
    expect(strip).toContain("loading='lazy'")
    expect(strip).toContain('width={card.width}')
    expect(strip).toContain('height={card.height}')
    expect(strip).toContain('3D Gold Foil')
    expect(strip).toContain('Outlined Vector SVG')
    expect(strip).toContain('Mirrored Tattoo Stencil')
    expect(strip).toContain("href: '/ai-font-generator'")
    expect(strip).toContain("href: '/tattoo-font-generator'")
  })

  it('keeps homepage free anchors + adds dual Free/Pro path cards with lazy explicit-size images', () => {
    const home = read('app/page.tsx')
    expect(home).toContain('HomeDualPathCards')
    expect(home).toContain('<HomeFontTools />')
    expect(read('components/tools/HomeFontTools.tsx')).toContain("id='unicode-copy'")
    expect(read('components/tools/HomeFontTools.tsx')).toContain("id='font-image'")
    const cards = read('components/home/HomeDualPathCards.tsx')
    expect(cards).toContain('Free Instant Copy &amp; 24 TTF')
    expect(cards).toContain('Pro 3D Foil Art, Outlined SVG &amp; Tattoo Stencil')
    expect(cards).toContain('$4.99 One-Time')
    expect(cards).toContain("href='#unicode-copy'")
    expect(cards).toContain("loading='lazy'")
    expect(cards).toContain('width={640}')
    expect(cards).toContain('height={320}')
    expect(cards).toContain('width={sample.width}')
    expect(cards).toContain('height={sample.height}')
  })

  it('replaces the AI page TTF promo with a lazy Before -> After glyph corridor and dual downloads', () => {
    const aiPage = read('app/ai-font-generator/page.tsx')
    expect(aiPage).toContain('BeforeAfterCorridor')
    expect(aiPage).not.toContain('Need Ready-to-Install')
    const corridor = read('components/studio/BeforeAfterCorridor.tsx')
    expect(corridor).toContain('Before')
    expect(corridor).toContain('After')
    expect(corridor).toContain("loading='lazy'")
    expect(corridor).toContain('width={640}')
    expect(corridor).toContain('height={400}')
    const studio = read('components/ai/MaterialLetteringStudio.tsx')
    expect(studio).toContain('Download Transparent PNG')
    expect(studio).toContain('Download Outlined Vector SVG')
    expect(studio).toContain('1K Preview')
    expect(studio).toContain('2K HD')
    expect(studio).toContain('4K Print')
    expect(studio).toContain('Dark Showcase')
    expect(studio).toContain('Transparent Checkerboard')
  })

  it('draws Step 1 glyph references from local TTF opentype.js outlines (B1 fix)', () => {
    const client = read('lib/ai-image-client.ts')
    expect(client).toContain("await import('@/lib/outlined-text')")
    expect(client).toContain('draw(ctx)')
    expect(client).toContain('font.getPath')
    expect(client).toContain('document.fonts.load')
    expect(client).toContain('fontData?: ArrayBuffer | Uint8Array | null')
    expect(client).not.toMatch(/from ['"]opentype\.js['"]/)

    const material = read('components/ai/MaterialLetteringStudio.tsx')
    expect(material).toContain('fontUrl: selectedFontUrl')
    expect(material).toContain("data-testid='glyph-reference-image'")
    expect(material).toContain('data-reference-engine={referenceEngine')

    const tattoo = read('components/ai/TattooLetteringStudio.tsx')
    expect(tattoo).toContain('fontUrl: selectedFontUrl')
    expect(tattoo).toContain("data-testid='tattoo-glyph-reference-image'")
    expect(tattoo).toContain('data-reference-engine={glyphReferenceEngine')
    expect(tattoo).toContain('document.fonts.load')
  })

  it('structures the tattoo studio as a clear AI Skin Try-On + Thermal Stencil dual-core workbench', () => {
    const tattoo = read('components/ai/TattooLetteringStudio.tsx')
    expect(tattoo).toContain("id='ai-skin-tryon'")
    expect(tattoo).toContain("id='thermal-stencil'")
    expect(tattoo).toContain('1 · AI Skin Try-On')
    expect(tattoo).toContain('2 · Mirrored Thermal Stencil')
    expect(tattoo).toContain('Before / After comparison slider')
    expect(tattoo).toContain('Mirrored for Thermal Paper')
    expect(tattoo).toContain('Mirrored for direct skin transfer')
    expect(tattoo).toContain('data-testid=\'thermal-stencil-preview\'')
  })
})
