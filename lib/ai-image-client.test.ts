import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createGlyphReferenceDataUrl,
  drawOpentypeGlyphReference,
  inferCanvasFontWeight
} from '@/lib/ai-image-client'
import { parseOutlinedFont } from '@/lib/outlined-text'

const fontBuffer = (fileName: string) => {
  const file = fs.readFileSync(path.join(process.cwd(), 'public', 'fonts', fileName))
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer
}

type RecordedDraw = {
  moveTo: number
  quad: number
  bezier: number
  lineTo: number
  close: number
  fills: string[]
  fillTexts: number
}

function createFakeContext(): { ctx: CanvasRenderingContext2D; recorded: RecordedDraw } {
  const recorded: RecordedDraw = {
    moveTo: 0,
    quad: 0,
    bezier: 0,
    lineTo: 0,
    close: 0,
    fills: [],
    fillTexts: 0
  }
  const ctx = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    font: '',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    beginPath() {},
    moveTo() {
      recorded.moveTo += 1
    },
    lineTo() {
      recorded.lineTo += 1
    },
    quadraticCurveTo() {
      recorded.quad += 1
    },
    bezierCurveTo() {
      recorded.bezier += 1
    },
    closePath() {
      recorded.close += 1
    },
    fill() {
      recorded.fills.push(String(this.fillStyle))
    },
    stroke() {},
    fillRect() {},
    fillText() {
      recorded.fillTexts += 1
    },
    measureText(text: string) {
      return { width: text.length * 10 }
    }
  }
  return { ctx: ctx as unknown as CanvasRenderingContext2D, recorded }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Step 1 glyph reference uses real local opentype.js outlines', () => {
  it('draws UnifrakturCook via font.getPath().draw() with true blackletter geometry', async () => {
    const unifraktur = await parseOutlinedFont(fontBuffer('UnifrakturCook-Bold.ttf'))
    const specialElite = await parseOutlinedFont(fontBuffer('SpecialElite-Regular.ttf'))
    const first = createFakeContext()
    const result = drawOpentypeGlyphReference(
      first.ctx,
      unifraktur,
      'OldFont',
      1280,
      720,
      '#FFFFFF'
    )

    expect(result.engine).toBe('opentype')
    expect(result.glyphCount).toBe(7)
    expect(result.lineCount).toBe(1)
    expect(result.bounds.width).toBeLessThanOrEqual(1280 * 0.84 + 0.01)
    expect(result.bounds.height).toBeLessThanOrEqual(720 * 0.72 + 0.01)
    expect(first.recorded.fills).toEqual(['#FFFFFF'])
    expect(first.recorded.fillTexts).toBe(0)
    expect(first.recorded.moveTo).toBeGreaterThan(10)
    expect(first.recorded.quad + first.recorded.bezier).toBeGreaterThan(10)

    // Bounds match the exact opentype.js Font.getPath() outline for UnifrakturCook.
    const directPath = unifraktur.getPath!('OldFont', 0, 0, result.fontSize, {
      kerning: false,
      letterSpacing: 0,
      hinting: false,
      drawSVG: false,
      drawLayers: false
    })
    const directBox = directPath.getBoundingBox()
    expect(result.bounds.width).toBeCloseTo(directBox.x2 - directBox.x1, 1)
    expect(result.bounds.height).toBeCloseTo(directBox.y2 - directBox.y1, 1)

    // Different local fonts produce different outline geometry (proves real font glyphs, not system sans-serif fallback).
    const second = createFakeContext()
    const otherFont = drawOpentypeGlyphReference(
      second.ctx,
      specialElite,
      'OldFont',
      1280,
      720,
      '#FFFFFF'
    )
    expect(otherFont.bounds.height).not.toBeCloseTo(result.bounds.height, 0)
    expect(
      Math.abs(otherFont.bounds.height - result.bounds.height) / result.bounds.height
    ).toBeGreaterThan(0.05)
    expect(second.recorded.fills).toEqual(['#FFFFFF'])
    expect(second.recorded.fillTexts).toBe(0)
  })

  it('supports multiline text with the same outline path renderer', async () => {
    const unifraktur = await parseOutlinedFont(fontBuffer('UnifrakturCook-Bold.ttf'))
    const fake = createFakeContext()
    const result = drawOpentypeGlyphReference(fake.ctx, unifraktur, 'Old\nFont', 1280, 720, '#000000')
    expect(result.engine).toBe('opentype')
    expect(result.lineCount).toBe(2)
    expect(result.glyphCount).toBe(7)
    expect(fake.recorded.fills).toEqual(['#000000', '#000000'])
    expect(fake.recorded.fillTexts).toBe(0)
  })

  it('createGlyphReferenceDataUrl uses opentype paths for uploaded local font bytes', async () => {
    const fake = createFakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.ctx)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,FAKEPNG')
    const result = await createGlyphReferenceDataUrl({
      text: 'OldFont',
      fontFamilyCss: 'serif',
      mode: 'white-on-black',
      fontData: fontBuffer('UnifrakturCook-Bold.ttf')
    })
    expect(result.engine).toBe('opentype')
    expect(result.fontSource).toBe('uploaded-local-font')
    expect(result.dataUrl).toBe('data:image/png;base64,FAKEPNG')
    expect(fake.recorded.fills.length).toBeGreaterThan(0)
    expect(fake.recorded.fillTexts).toBe(0)
  })

  it('falls back to explicit document.fonts.load with correct fontWeight only when no local TTF exists', async () => {
    const fake = createFakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.ctx)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,FALLBACK')
    const fontLoad = vi.fn().mockResolvedValue([])
    const originalFonts = Object.getOwnPropertyDescriptor(document, 'fonts')
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { load: fontLoad, ready: Promise.resolve() }
    })
    try {
      const result = await createGlyphReferenceDataUrl({
        text: 'OldFont',
        fontFamilyCss: 'UnifrakturCook, var(--font-blackletter), cursive',
        mode: 'white-on-black',
        fontWeight: 700
      })
      expect(result.engine).toBe('canvas-fallback')
      expect(result.fontSource).toBeUndefined()
      expect(fontLoad).toHaveBeenCalled()
      expect(String(fontLoad.mock.calls[0][0])).toMatch(/^700 \d+px UnifrakturCook/)
      expect(fake.recorded.fillTexts).toBe(1)
    } finally {
      if (originalFonts) Object.defineProperty(document, 'fonts', originalFonts)
      else delete (document as unknown as { fonts?: unknown }).fonts
    }
  })

  it('infers the correct canvas fallback weight for blackletter faces', () => {
    expect(inferCanvasFontWeight({ fontWeight: 700 })).toBe(700)
    expect(inferCanvasFontWeight({ fontFamilyCss: 'var(--font-blackletter), cursive' })).toBe(700)
    expect(inferCanvasFontWeight({ fontFamilyCss: '"UnifrakturCook", cursive' })).toBe(700)
    expect(inferCanvasFontWeight({ fontFamilyCss: 'Cinzel, serif' })).toBe(400)
  })
})
