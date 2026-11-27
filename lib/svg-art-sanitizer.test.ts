import { describe, expect, it } from 'vitest'
import { buildFallbackArtSvg, sanitizeArtSvg } from './svg-art-sanitizer'

describe('svg-art-sanitizer', () => {
  it('sanitizes XSS vectors and external URLs while keeping SVG shaders intact', () => {
    const maliciousSvg = `\`\`\`svg
<svg width="2000" viewBox="0 0 100 100" onload="alert(1)">
  <defs>
    <linearGradient id="gold"><stop offset="0%" stop-color="#ffd700" /></linearGradient>
    <filter id="bevel"><feSpecularLighting surfaceScale="4"><fePointLight x="10" y="10" z="50" /></feSpecularLighting></filter>
  </defs>
  <script>alert('xss')</script>
  <foreignObject><div>evil</div></foreignObject>
  <a href="https://evil.example"><rect width="100" height="100" fill="url(https://evil.example/bg)" /></a>
  <text x="480" y="270" fill="url(#gold)" filter="url(#bevel)" onclick="steal()">Blackstone Brew</text>
</svg>
\`\`\``

    const result = sanitizeArtSvg(maliciousSvg, {
      expectedText: 'Blackstone Brew',
      idPrefix: 'testpref_'
    })

    expect(result.ok).toBe(true)
    expect(result.svg).toBeTruthy()
    const svg = result.svg!
    expect(svg).not.toContain('<script')
    expect(svg).not.toContain('<foreignObject')
    expect(svg).not.toContain('onload=')
    expect(svg).not.toContain('onclick=')
    expect(svg).not.toContain('https://evil.example')
    expect(svg).toContain('viewBox="0 0 960 540"')
    expect(svg).toContain('id="testpref_gold"')
    expect(svg).toContain('fill="url(#testpref_gold)"')
    expect(svg).toContain('filter="url(#testpref_bevel)"')
    expect(svg).toContain('<feSpecularLighting')
  })

  it('rejects SVGs whose visible text does not match user phrase', () => {
    const mismatched =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540"><text x="480" y="270">Totally Wrong Words</text></svg>'
    const res = sanitizeArtSvg(mismatched, { expectedText: 'Memento Mori' })
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('text_mismatch')
  })

  it('accepts multi-line tspan/text splits of user phrase', () => {
    const splitSvg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540"><text x="480" y="230">Memento</text><text x="480" y="310">Mori</text></svg>'
    const res = sanitizeArtSvg(splitSvg, { expectedText: 'Memento Mori' })
    expect(res.ok).toBe(true)
  })

  it('builds a valid fallback SVG plate with 100% spelling accuracy', () => {
    const svg = buildFallbackArtSvg({
      text: 'Blackstone Brew',
      preset: 'gold-foil',
      fontFamily: "'UnifrakturMaguntia', Georgia, serif",
      transparent: false
    })
    expect(svg).toContain('viewBox="0 0 960 540"')
    expect(svg).toContain('Blackstone Brew')
    expect(svg).toContain('<feSpecularLighting')

    const transparentSvg = buildFallbackArtSvg({
      text: 'No Bg',
      preset: 'gothic-chrome',
      fontFamily: 'serif',
      transparent: true
    })
    expect(transparentSvg).not.toContain('<rect width="960" height="540"')
  })
})
