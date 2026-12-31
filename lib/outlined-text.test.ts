import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  generateOutlinedSvgFromFontData,
  layoutOutlinedText,
  parseOutlinedFont
} from '@/lib/outlined-text'
import {
  LOCAL_FONT_FILE_BY_ID,
  LOCAL_OUTLINE_FONTS,
  getNearestLocalFontId,
  hasLocalOutlineFont
} from '@/lib/studio-presets'

const fontBuffer = (fileName: string) => {
  const file = fs.readFileSync(path.join(process.cwd(), 'public', 'fonts', fileName))
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
}

const unifraktur = fontBuffer('UnifrakturCook-Bold.ttf')

describe('opentype.js true outlined vector SVG', () => {
  it('exports pure <path> outlined SVG with valid viewBox, xmlns and no <text>', async () => {
    const result = await generateOutlinedSvgFromFontData(unifraktur, {
      text: 'Old English',
      fontSize: 64,
      letterSpacing: 1,
      lineHeight: 1.2,
      curve: 'straight',
      padding: 24,
      inkColor: '#111827'
    })
    expect(result.outlined).toBe(true)
    expect(result.svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"')
    expect(result.svg).toMatch(/viewBox="0 0 \d+ \d+"/)
    expect(result.svg).toContain('<path')
    expect(result.svg).not.toContain('<text')
    expect(result.glyphCount).toBe(10)
    const xmlDoc = new DOMParser().parseFromString(result.svg, 'image/svg+xml')
    expect(xmlDoc.querySelector('parsererror')).toBeNull()
    expect(result.width).toBeGreaterThan(200)
    expect(result.height).toBeGreaterThan(40)
  })

  it('supports multiline, letter spacing, line height and curved arcs as true paths', async () => {
    const straight = await generateOutlinedSvgFromFontData(unifraktur, {
      text: 'Old\nFont',
      fontSize: 64,
      lineHeight: 1.4,
      letterSpacing: 0,
      curve: 'straight'
    })
    expect(straight.svg).not.toContain('<text')
    expect(straight.glyphCount).toBe(7)
    expect(straight.height).toBeGreaterThan(120)

    for (const curve of ['arch-up', 'arch-down', 'wave', 'circle-badge'] as const) {
      const curved = await generateOutlinedSvgFromFontData(unifraktur, {
        text: 'Heritage',
        fontSize: 64,
        letterSpacing: 2,
        curve
      })
      expect(curved.svg).toContain('<path')
      expect(curved.svg).not.toContain('<text')
      expect(curved.svg).toMatch(/viewBox="0 0 \d+ \d+"/)
      expect(curved.glyphCount).toBe(8)
      expect(curved.svg).toContain('rotate(')
    }
  })

  it('maps all 24 hosted TTF files and provides one-click nearest local outline fallback', async () => {
    expect(LOCAL_OUTLINE_FONTS).toHaveLength(24)
    for (const font of LOCAL_OUTLINE_FONTS) {
      const filePath = path.join(process.cwd(), 'public', 'fonts', font.fileName)
      expect(fs.existsSync(filePath)).toBe(true)
      expect(Object.values(LOCAL_FONT_FILE_BY_ID)).toContain(font.fileName)
    }
    expect(hasLocalOutlineFont('unifraktur')).toBe(true)
    expect(hasLocalOutlineFont('medieval')).toBe(false)
    expect(hasLocalOutlineFont(getNearestLocalFontId('medieval'))).toBe(true)
    expect(getNearestLocalFontId('typewriter')).toBe('typewriter')
  })

  it('lays out glyph matrices deterministically for canvas/4K export', async () => {
    const font = await parseOutlinedFont(unifraktur)
    const layout = layoutOutlinedText(font, { text: 'A', fontSize: 100 })
    expect(layout.items).toHaveLength(1)
    expect(layout.width).toBeGreaterThan(0)
    expect(layout.height).toBeGreaterThan(0)
    expect(layout.items[0].matrix.a).toBe(1)
  })
})
