import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseOutlinedFont } from '@/lib/outlined-text'
import { buildPdfFromJpeg } from '@/lib/pdf-export'
import {
  STENCIL_WIDTH_PRESETS,
  buildThermalStencilSvgFromFont,
  formatStencilSizeLabel,
  generateThermalStencilFromFontData,
  getStencilMirrorMatrix,
  getStencilMirrorTransform,
  getStencilPixelWidth,
  inchesToPixels
} from '@/lib/thermal-stencil'

const unifraktur = (() => {
  const file = fs.readFileSync(path.join(process.cwd(), 'public', 'fonts', 'UnifrakturCook-Bold.ttf'))
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
})()

describe('300DPI mirrored thermal tattoo stencil', () => {
  it('maps 3"/4"/5"/6" presets to 300DPI pixel widths', () => {
    expect(STENCIL_WIDTH_PRESETS.map(p => p.pixels)).toEqual([900, 1200, 1500, 1800])
    expect(getStencilPixelWidth(3)).toBe(900)
    expect(getStencilPixelWidth(4)).toBe(1200)
    expect(getStencilPixelWidth(5)).toBe(1500)
    expect(getStencilPixelWidth(6)).toBe(1800)
    expect(inchesToPixels(3)).toBe(900)
    expect(formatStencilSizeLabel(3)).toBe('3" (900px @ 300DPI)')
  })

  it('computes horizontal mirror matrix and SVG transform around page width', () => {
    expect(getStencilMirrorTransform(900)).toBe('translate(900, 0) scale(-1, 1)')
    const matrix = getStencilMirrorMatrix(900)
    expect(matrix.a).toBe(-1)
    expect(matrix.d).toBe(1)
    expect(matrix.a * 120 + matrix.e).toBe(780)
    expect(matrix.a * 0 + matrix.e).toBe(900)
  })

  it('renders outline-only mirrored stencil with vector size ruler and no <text>', async () => {
    const result = await generateThermalStencilFromFontData(unifraktur, {
      text: 'Memento Mori',
      widthInches: 3,
      mode: 'outline',
      mirror: true
    })
    expect(result.widthPx).toBe(900)
    expect(result.dpi).toBe(300)
    expect(result.widthInches).toBe(3)
    expect(result.heightInches).toBeGreaterThan(0.5)
    expect(result.svg).toContain('viewBox="0 0 900 ')
    expect(result.svg).toContain(getStencilMirrorTransform(900))
    expect(result.svg).toContain('<path')
    expect(result.svg).not.toContain('<text')
    expect(result.svg).toContain('fill="#ffffff"')
    expect(result.svg).toContain('stroke="#000000"')
    expect(result.svg).toContain('data-ruler-inches="3"')
    expect(result.svg).toContain('data-ruler-label="3&quot; (900px @ 300DPI)"')
    const xmlDoc = new DOMParser().parseFromString(result.svg, 'image/svg+xml')
    expect(xmlDoc.querySelector('parsererror')).toBeNull()
    expect(result.svg).toContain('data-ruler-dpi="300"')
    expect(result.svg).toContain('<line')
    expect(result.rulerLabel).toBe('3" (900px @ 300DPI)')
  })

  it('supports solid black fill and unmirrored output', async () => {
    const font = await parseOutlinedFont(unifraktur)
    const result = buildThermalStencilSvgFromFont(font, {
      text: '1998',
      widthInches: 4,
      mode: 'solid',
      mirror: false
    })
    expect(result.widthPx).toBe(1200)
    expect(result.mirror).toBe(false)
    expect(result.svg).not.toContain('scale(-1, 1)')
    expect(result.svg).toContain('fill="#000000"')
    expect(result.svg).toContain('data-ruler-inches="4"')
    expect(result.svg).not.toContain('<text')
  })

  it('builds a print-ready PDF at exact physical page size', () => {
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
    const pdf = buildPdfFromJpeg({
      jpegBytes,
      pixelWidth: 900,
      pixelHeight: 700,
      widthInches: 3,
      heightInches: 700 / 300
    })
    const text = new TextDecoder('latin1').decode(pdf)
    expect(text.startsWith('%PDF-1.4')).toBe(true)
    expect(text).toContain('/MediaBox [0 0 216 ')
    expect(text).toContain('/Width 900 /Height 700')
    expect(text).toContain('/Filter /DCTDecode')
    expect(text).toContain('%%EOF')
  })
})
