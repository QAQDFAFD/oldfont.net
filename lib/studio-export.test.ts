import { describe, expect, it } from 'vitest'
import { generateVectorSvgString } from './studio-export'

describe('vector SVG and tattoo stencil generator', () => {
  it('produces valid SVG markup with gradient defs and escaped text', async () => {
    const { svg } = await generateVectorSvgString({
      text: 'Old & Bold',
      fontFamily: 'serif',
      fontSize: 48,
      letterSpacing: 2,
      lineHeight: 1.2,
      inkColor: '#c59b47',
      gradientStops: ['#fff3c4', '#c59b47', '#7b581b'],
      backgroundColor: '#f7f4eb',
      transparent: true,
      padding: 24,
      curve: 'arch-up',
      frame: 'vintage-flourish',
      effect: 'flat'
    })
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain('Old &amp; Bold')
    expect(svg).toContain('linearGradient id="inkGrad"')
    expect(svg).toContain('<textPath href="#curvePath"')
  })

  it('produces mirrored black-on-white tattoo stencil SVG', async () => {
    const { svg } = await generateVectorSvgString({
      text: 'Memento',
      fontFamily: 'serif',
      fontSize: 56,
      letterSpacing: 1,
      lineHeight: 1.2,
      inkColor: '#000000',
      backgroundColor: '#ffffff',
      transparent: false,
      padding: 30,
      curve: 'straight',
      frame: 'none',
      effect: 'tattoo-stencil',
      mirror: true
    })
    expect(svg).toContain('scale(-1, 1)')
    expect(svg).toContain('fill="#ffffff"')
    expect(svg).toContain('stroke="#000000"')
  })
})
