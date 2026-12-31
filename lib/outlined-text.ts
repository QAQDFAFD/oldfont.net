import { escapeHtml } from '@/lib/sanitize'
import type { CurveMode } from '@/lib/studio-presets'

export type OpentypeBoundingBox = { x1: number; y1: number; x2: number; y2: number }

export type OpentypePath = {
  toPathData(decimalPlaces?: number): string
  getBoundingBox(): OpentypeBoundingBox
  draw(ctx: CanvasRenderingContext2D): void
  fill?: string | null
  stroke?: string | null
  strokeWidth?: number
}

export type OpentypeRenderOptions = {
  kerning?: boolean
  letterSpacing?: number
  hinting?: boolean
  drawSVG?: boolean
  drawLayers?: boolean
}

export type OpentypeGlyph = {
  index?: number
  advanceWidth?: number
  getPath(x: number, y: number, fontSize: number): OpentypePath
}

export type OpentypeFont = {
  unitsPerEm: number
  ascender: number
  descender: number
  charToGlyph(char: string): OpentypeGlyph
  getPath?(
    text: string,
    x: number,
    y: number,
    fontSize: number,
    options?: OpentypeRenderOptions
  ): OpentypePath
}

type OpentypeModule = {
  parse(buffer: ArrayBuffer): OpentypeFont
}

let cachedOpentypeModule: OpentypeModule | null = null

export class OutlinedFontUnavailableError extends Error {
  code = 'LOCAL_OUTLINE_FONT_REQUIRED' as const
  constructor(message = 'This font cannot be outlined because its local .ttf file is unavailable.') {
    super(message)
    this.name = 'OutlinedFontUnavailableError'
  }
}

export const OUTLINED_FONT_REQUIRED_MESSAGE =
  'True outlined vector SVG requires one of our 24 locally hosted .ttf fonts (or your own uploaded .ttf/.otf). Switch to the nearest local outline-able vintage font to export real <path> outlines.'

export async function loadOpentypeModule(): Promise<OpentypeModule> {
  if (!cachedOpentypeModule) {
    const imported = (await import('opentype.js')) as unknown as {
      default?: OpentypeModule
    } & Partial<OpentypeModule>
    const resolved = (imported.default ?? imported) as unknown as OpentypeModule
    if (typeof resolved?.parse !== 'function') {
      throw new Error('opentype.js parse() is unavailable in this runtime.')
    }
    cachedOpentypeModule = resolved
  }
  return cachedOpentypeModule
}

function normalizeFontBuffer(fontData: ArrayBuffer | Uint8Array): ArrayBuffer {
  const source = ArrayBuffer.isView(fontData)
    ? new Uint8Array(fontData.buffer, fontData.byteOffset, fontData.byteLength)
    : new Uint8Array(fontData as ArrayBuffer)
  const copy = new Uint8Array(source.byteLength)
  copy.set(source)
  return copy.buffer
}

export async function parseOutlinedFont(fontData: ArrayBuffer | Uint8Array): Promise<OpentypeFont> {
  const opentype = await loadOpentypeModule()
  return opentype.parse(normalizeFontBuffer(fontData))
}

export type OutlinedMatrix = {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
}

export type OutlinedLayoutItem = {
  d: string
  transform: string
  matrix: OutlinedMatrix
  advance: number
  char: string
}

export type OutlinedLayoutOptions = {
  text?: string
  fontSize?: number
  letterSpacing?: number
  lineHeight?: number
  curve?: CurveMode
  align?: 'center' | 'left'
}

export type OutlinedLayout = {
  items: OutlinedLayoutItem[]
  minX: number
  minY: number
  maxX: number
  maxY: number
  width: number
  height: number
  glyphCount: number
  missingGlyphs: string[]
}

type CurvePoint = { yOffset: number; angleDeg: number; xOverride?: number }

function resolveCurvePoint(
  curve: CurveMode,
  u: number,
  centerX: number,
  lineWidth: number,
  fontSize: number
): CurvePoint {
  if (curve === 'straight') return { yOffset: 0, angleDeg: 0 }

  if (curve === 'circle-badge') {
    const radius = Math.max(fontSize * 1.8, lineWidth / Math.PI)
    const xShift = (u * lineWidth) / 2
    const angle = xShift / radius
    return {
      yOffset: radius * (1 - Math.cos(angle)),
      angleDeg: (angle * 180) / Math.PI,
      xOverride: lineWidth / 2 + radius * Math.sin(angle) - centerX
    }
  }

  const halfWidth = Math.max(lineWidth / 2, 1)
  const x = u * halfWidth
  const amp = fontSize * 0.85
  let yOffset = 0
  let dyDx = 0

  if (curve === 'arch-up') {
    yOffset = -amp * (1 - u * u)
    dyDx = (4 * amp * u) / Math.max(lineWidth, 1)
  } else if (curve === 'arch-down') {
    yOffset = amp * (1 - u * u)
    dyDx = (-4 * amp * u) / Math.max(lineWidth, 1)
  } else if (curve === 'wave') {
    const waveAmp = fontSize * 0.55
    yOffset = -waveAmp * Math.sin(Math.PI * u)
    dyDx = ((-waveAmp * Math.PI * Math.cos(Math.PI * u)) * 2) / Math.max(lineWidth, 1)
  }
  void x
  return {
    yOffset,
    angleDeg: (Math.atan(dyDx) * 180) / Math.PI
  }
}

function transformBox(matrix: OutlinedMatrix, box: OpentypeBoundingBox) {
  const corners: Array<[number, number]> = [
    [box.x1, box.y1],
    [box.x2, box.y1],
    [box.x1, box.y2],
    [box.x2, box.y2]
  ]
  return corners.map(([x, y]) => ({
    x: matrix.a * x + matrix.c * y + matrix.e,
    y: matrix.b * x + matrix.d * y + matrix.f
  }))
}

export function layoutOutlinedText(
  font: OpentypeFont,
  options: OutlinedLayoutOptions
): OutlinedLayout {
  const fontSize = Math.max(8, options.fontSize ?? 64)
  const letterSpacing = options.letterSpacing ?? 0
  const lineHeight = Math.max(0.6, options.lineHeight ?? 1.2)
  const curve: CurveMode = options.curve ?? 'straight'
  const align = options.align ?? 'center'
  const unitsPerEm = font.unitsPerEm || 1000

  let rawText = (options.text ?? '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ')
  if (!rawText.trim()) rawText = 'OldFont'
  const lines = rawText.split('\n')

  const items: OutlinedLayoutItem[] = []
  const missingGlyphs: string[] = []
  const lineMetrics = lines.map(line => {
    const chars = Array.from(line)
    let width = 0
    const glyphs = chars.map((char, index) => {
      const glyph = font.charToGlyph(char)
      const advance = ((glyph.advanceWidth ?? unitsPerEm * 0.5) / unitsPerEm) * fontSize
      width += advance + (index < chars.length - 1 ? letterSpacing : 0)
      return { char, glyph, advance }
    })
    return { glyphs, width }
  })

  const maxLineWidth = Math.max(...lineMetrics.map(m => m.width), fontSize)
  const lineBoxHeight = fontSize * lineHeight
  const ascenderRatio = Math.min(1.25, Math.max(0.5, (font.ascender || unitsPerEm * 0.8) / unitsPerEm))

  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  lineMetrics.forEach((metric, lineIndex) => {
    const lineOffsetX = align === 'left' ? 0 : (maxLineWidth - metric.width) / 2
    const baselineY = lineIndex * lineBoxHeight + fontSize * ascenderRatio
    let cursorX = 0

    metric.glyphs.forEach(({ char, glyph, advance }, glyphIndex) => {
      const glyphPath = glyph.getPath(0, 0, fontSize)
      const d = glyphPath.toPathData(2)
      const penX = lineOffsetX + cursorX
      const isLast = glyphIndex === metric.glyphs.length - 1

      if (d && d.trim()) {
        const u = metric.width > 0 ? ((cursorX + advance / 2) / metric.width) * 2 - 1 : 0
        const curvePoint = resolveCurvePoint(
          curve,
          u,
          cursorX + advance / 2,
          metric.width,
          fontSize
        )
        const angleRad = (curvePoint.angleDeg * Math.PI) / 180
        const cos = Math.cos(angleRad)
        const sin = Math.sin(angleRad)
        const finalCenterX = penX + advance / 2 + (curvePoint.xOverride ?? 0)
        const finalBaselineY = baselineY + curvePoint.yOffset

        let matrix: OutlinedMatrix
        let transform: string
        if (curve === 'straight') {
          matrix = { a: 1, b: 0, c: 0, d: 1, e: penX, f: baselineY }
          transform = `translate(${penX.toFixed(2)} ${baselineY.toFixed(2)})`
        } else {
          matrix = {
            a: cos,
            b: sin,
            c: -sin,
            d: cos,
            e: finalCenterX - cos * (advance / 2),
            f: finalBaselineY - sin * (advance / 2)
          }
          transform = `translate(${finalCenterX.toFixed(2)} ${finalBaselineY.toFixed(2)}) rotate(${curvePoint.angleDeg.toFixed(2)}) translate(${(-advance / 2).toFixed(2)} 0)`
        }

        items.push({ d, transform, matrix, advance, char })
        const box = glyphPath.getBoundingBox()
        for (const point of transformBox(matrix, box)) {
          minX = Math.min(minX, point.x)
          maxX = Math.max(maxX, point.x)
          minY = Math.min(minY, point.y)
          maxY = Math.max(maxY, point.y)
        }
      } else if (char.trim() && glyph.index === 0 && !missingGlyphs.includes(char)) {
        missingGlyphs.push(char)
      }

      cursorX += advance + (isLast ? 0 : letterSpacing)
    })
  })

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    minX = 0
    minY = -fontSize
    maxX = maxLineWidth
    maxY = 0
  }

  return {
    items,
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    glyphCount: items.length,
    missingGlyphs
  }
}

export type OutlinedSvgOptions = OutlinedLayoutOptions & {
  padding?: number
  inkColor?: string
  strokeColor?: string
  strokeWidth?: number
  background?: string | null
  mirror?: boolean
  fill?: string
  outlineOnly?: boolean
  title?: string
}

export type OutlinedSvgResult = {
  svg: string
  width: number
  height: number
  glyphCount: number
  missingGlyphs: string[]
  outlined: true
}

export function buildOutlinedSvgFromLayout(
  layout: OutlinedLayout,
  options: OutlinedSvgOptions
): OutlinedSvgResult {
  const padding = Math.max(0, options.padding ?? 24)
  const inkColor = escapeHtml(options.inkColor ?? '#111827')
  const outlineOnly = Boolean(options.outlineOnly)
  const fill = escapeHtml(options.fill ?? (outlineOnly ? '#ffffff' : inkColor))
  const strokeColor = escapeHtml(options.strokeColor ?? (outlineOnly ? '#000000' : 'none'))
  const strokeWidth = options.strokeWidth ?? (outlineOnly ? 2 : 0)

  const width = Math.ceil(layout.width + padding * 2)
  const height = Math.ceil(layout.height + padding * 2)
  const translateX = padding - layout.minX
  const translateY = padding - layout.minY

  const pathMarkup = layout.items
    .map(item => {
      const strokeAttrs =
        strokeColor !== 'none' && strokeWidth > 0
          ? ` stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"`
          : ''
      return `<path d="${item.d}" transform="${item.transform}" fill="${fill}"${strokeAttrs} />`
    })
    .join('\n    ')

  const bgMarkup = options.background
    ? `<rect width="${width}" height="${height}" fill="${escapeHtml(options.background)}" />`
    : ''
  const contentGroup = `<g transform="translate(${translateX.toFixed(2)} ${translateY.toFixed(2)})">\n    ${pathMarkup}\n  </g>`
  const mirroredGroup = options.mirror
    ? `<g transform="translate(${width}, 0) scale(-1, 1)">\n  ${contentGroup}\n  </g>`
    : contentGroup
  const titleMarkup = options.title ? `<title>${escapeHtml(options.title)}</title>` : ''

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
  ${titleMarkup}
  ${bgMarkup}
  ${mirroredGroup}
</svg>`

  return {
    svg,
    width,
    height,
    glyphCount: layout.glyphCount,
    missingGlyphs: layout.missingGlyphs,
    outlined: true
  }
}

export function buildOutlinedSvgFromFont(
  font: OpentypeFont,
  options: OutlinedSvgOptions
): OutlinedSvgResult {
  const layout = layoutOutlinedText(font, options)
  return buildOutlinedSvgFromLayout(layout, options)
}

export async function generateOutlinedSvgFromFontData(
  fontData: ArrayBuffer | Uint8Array,
  options: OutlinedSvgOptions
): Promise<OutlinedSvgResult> {
  const font = await parseOutlinedFont(fontData)
  return buildOutlinedSvgFromFont(font, options)
}

export async function generateOutlinedSvgFromUrl(
  fontUrl: string,
  options: OutlinedSvgOptions
): Promise<OutlinedSvgResult> {
  let response: Response
  try {
    response = await fetch(fontUrl)
  } catch {
    throw new OutlinedFontUnavailableError()
  }
  if (!response.ok) throw new OutlinedFontUnavailableError()
  let buffer: ArrayBuffer
  try {
    buffer = await response.arrayBuffer()
  } catch {
    throw new OutlinedFontUnavailableError()
  }
  try {
    return await generateOutlinedSvgFromFontData(buffer, options)
  } catch {
    throw new OutlinedFontUnavailableError('Could not parse that font file for outlining.')
  }
}

export async function generateOutlinedSvgFromFile(
  file: File,
  options: OutlinedSvgOptions
): Promise<OutlinedSvgResult> {
  const buffer = await file.arrayBuffer()
  try {
    return await generateOutlinedSvgFromFontData(buffer, options)
  } catch {
    throw new OutlinedFontUnavailableError('Could not parse that uploaded font file.')
  }
}
