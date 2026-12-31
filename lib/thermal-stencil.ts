import {
  layoutOutlinedText,
  parseOutlinedFont,
  type OpentypeFont
} from '@/lib/outlined-text'
import { escapeHtml } from '@/lib/sanitize'
import type { CurveMode } from '@/lib/studio-presets'

export const THERMAL_STENCIL_DPI = 300

export type StencilWidthInches = 3 | 4 | 5 | 6
export type StencilFillMode = 'outline' | 'solid'

export const STENCIL_WIDTH_PRESETS: ReadonlyArray<{
  inches: StencilWidthInches
  label: string
  pixels: number
}> = [
  { inches: 3, label: '3"', pixels: 900 },
  { inches: 4, label: '4"', pixels: 1200 },
  { inches: 5, label: '5"', pixels: 1500 },
  { inches: 6, label: '6"', pixels: 1800 }
]

export function inchesToPixels(inches: number, dpi = THERMAL_STENCIL_DPI): number {
  return Math.round(inches * dpi)
}

export function getStencilPixelWidth(widthInches: StencilWidthInches): number {
  return inchesToPixels(widthInches, THERMAL_STENCIL_DPI)
}

export function getStencilMirrorTransform(widthPx: number): string {
  return `translate(${widthPx}, 0) scale(-1, 1)`
}

export function getStencilMirrorMatrix(widthPx: number): {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
} {
  return { a: -1, b: 0, c: 0, d: 1, e: widthPx, f: 0 }
}

export function formatStencilSizeLabel(widthInches: StencilWidthInches): string {
  return `${widthInches}" (${getStencilPixelWidth(widthInches)}px @ ${THERMAL_STENCIL_DPI}DPI)`
}

const BITMAP_FONT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '"': ['01010', '01010', '01010', '00000', '00000', '00000', '00000'],
  '@': ['01110', '10001', '10111', '10101', '10111', '10000', '01110'],
  '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
}

export function buildVectorLabelPath(
  text: string,
  x: number,
  y: number,
  scale = 2
): { d: string; width: number; height: number } {
  const glyphWidth = 5 * scale
  const glyphHeight = 7 * scale
  const gap = scale
  const segments: string[] = []
  let cursorX = x

  for (const char of text.toUpperCase()) {
    const pattern = BITMAP_FONT[char] ?? BITMAP_FONT[' ']
    pattern.forEach((row, rowIndex) => {
      for (let colIndex = 0; colIndex < 5; colIndex += 1) {
        if (row[colIndex] === '1') {
          const px = cursorX + colIndex * scale
          const py = y + rowIndex * scale
          segments.push(
            `M${px} ${py}h${scale}v${scale}h-${scale}Z`
          )
        }
      }
    })
    cursorX += glyphWidth + gap
  }

  return {
    d: segments.join(' '),
    width: Math.max(0, cursorX - gap - x),
    height: glyphHeight
  }
}

export function buildStencilRulerSvg(
  widthPx: number,
  widthInches: StencilWidthInches,
  options?: { margin?: number; topY?: number; ink?: string }
): { svg: string; height: number } {
  const margin = options?.margin ?? Math.max(24, Math.round(widthPx * 0.045))
  const topY = options?.topY ?? 0
  const ink = options?.ink ?? '#000000'
  const rulerHeight = 68
  const lineY = topY + 34
  const usableWidth = widthPx - margin * 2
  const tickSpacing = THERMAL_STENCIL_DPI / 4 // quarter-inch minor ticks
  const parts: string[] = []
  parts.push(`<line x1="${margin}" y1="${lineY}" x2="${widthPx - margin}" y2="${lineY}" stroke="${ink}" stroke-width="2" />`)

  const totalTicks = Math.round(usableWidth / tickSpacing)
  const actualSpacing = totalTicks > 0 ? usableWidth / totalTicks : tickSpacing
  for (let i = 0; i <= totalTicks; i += 1) {
    const x = margin + i * actualSpacing
    const isInch = i % 4 === 0
    const isHalf = i % 2 === 0
    const tickHeight = isInch ? 18 : isHalf ? 12 : 7
    parts.push(
      `<line x1="${x.toFixed(2)}" y1="${lineY}" x2="${x.toFixed(2)}" y2="${(lineY + tickHeight).toFixed(2)}" stroke="${ink}" stroke-width="${isInch ? 2 : 1}" />`
    )
    if (isInch) {
      const inchMark = i / 4
      if (inchMark <= widthInches) {
        const label = `${inchMark}"`
        const labelPath = buildVectorLabelPath(label, 0, 0, 1.6)
        const labelX = Math.min(
          Math.max(margin - 4, x - labelPath.width / 2),
          widthPx - margin - labelPath.width
        )
        const labelY = lineY + 22
        parts.push(`<path d="${labelPath.d}" transform="translate(${labelX.toFixed(2)} ${labelY.toFixed(2)})" fill="${ink}" />`)
      }
    }
  }

  const footerLabel = `${widthInches}" @ ${THERMAL_STENCIL_DPI}DPI`
  const footerPath = buildVectorLabelPath(footerLabel, 0, 0, 2)
  const footerX = Math.max(margin, Math.round((widthPx - footerPath.width) / 2))
  const footerY = lineY + 40
  parts.push(
    `<path d="${footerPath.d}" transform="translate(${footerX} ${footerY})" fill="${ink}" />`
  )

  const rulerSvg = `<g data-ruler-inches="${widthInches}" data-ruler-dpi="${THERMAL_STENCIL_DPI}" data-ruler-label="${escapeHtml(formatStencilSizeLabel(widthInches))}">\n    ${parts.join('\n    ')}\n  </g>`
  return { svg: rulerSvg, height: rulerHeight }
}

export type ThermalStencilOptions = {
  text: string
  widthInches: StencilWidthInches
  mode: StencilFillMode
  mirror?: boolean
  letterSpacing?: number
  lineHeight?: number
  curve?: CurveMode
  fontSize?: number
}

export type ThermalStencilResult = {
  svg: string
  widthPx: number
  heightPx: number
  widthInches: number
  heightInches: number
  dpi: number
  mode: StencilFillMode
  mirror: boolean
  rulerLabel: string
  glyphCount: number
  outlined: true
}

export function buildThermalStencilSvgFromFont(
  font: OpentypeFont,
  options: ThermalStencilOptions
): ThermalStencilResult {
  const widthPx = getStencilPixelWidth(options.widthInches)
  const margin = Math.max(24, Math.round(widthPx * 0.045))
  const availableWidth = widthPx - margin * 2
  const baseLetterSpacing = options.letterSpacing ?? 0
  const baseFontSize = options.fontSize ?? 100

  const baseLayout = layoutOutlinedText(font, {
    text: options.text,
    fontSize: baseFontSize,
    letterSpacing: baseLetterSpacing,
    lineHeight: options.lineHeight ?? 1.15,
    curve: options.curve ?? 'straight'
  })
  const scale = availableWidth / Math.max(baseLayout.width, 1)
  const fontSize = Math.max(8, baseFontSize * scale)
  const letterSpacing = baseLetterSpacing * scale
  const layout = layoutOutlinedText(font, {
    text: options.text,
    fontSize,
    letterSpacing,
    lineHeight: options.lineHeight ?? 1.15,
    curve: options.curve ?? 'straight'
  })

  const topMargin = margin
  const gapAfterArt = 20
  const bottomMargin = Math.max(20, Math.round(widthPx * 0.03))
  const rulerHeight = 68
  const heightPx = Math.ceil(topMargin + layout.height + gapAfterArt + rulerHeight + bottomMargin)
  const contentHeight = layout.height
  void contentHeight
  const translateX = (widthPx - layout.width) / 2 - layout.minX
  const translateY = topMargin - layout.minY

  const outlineMode = options.mode === 'outline'
  const strokeWidth = Math.max(1.5, Number((fontSize * 0.032).toFixed(2)))
  const fill = outlineMode ? '#ffffff' : '#000000'
  const stroke = '#000000'
  const strokeAttr = outlineMode
    ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"`
    : ` stroke="${stroke}" stroke-width="0.6" stroke-linejoin="round"`

  const paths = layout.items
    .map(
      item =>
        `<path d="${item.d}" transform="${item.transform}" fill="${fill}"${strokeAttr} />`
    )
    .join('\n      ')

  const artGroup = `<g transform="translate(${translateX.toFixed(2)} ${translateY.toFixed(2)})">\n      ${paths}\n    </g>`
  const mirror = options.mirror ?? true
  const mirroredArtGroup = mirror
    ? `<g transform="${getStencilMirrorTransform(widthPx)}">\n    ${artGroup}\n  </g>`
    : artGroup

  const ruler = buildStencilRulerSvg(widthPx, options.widthInches, {
    margin,
    topY: heightPx - bottomMargin - rulerHeight,
    ink: '#000000'
  })

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${widthPx} ${heightPx}" width="${widthPx}" height="${heightPx}" role="img">
  <title>${escapeHtml(`${options.widthInches} inch mirrored thermal tattoo stencil — ${outlineMode ? 'Outline Only (Thermal Transfer)' : 'Solid Black Fill'}`)}</title>
  <rect width="${widthPx}" height="${heightPx}" fill="#ffffff" />
  ${mirroredArtGroup}
  ${ruler.svg}
</svg>`

  return {
    svg,
    widthPx,
    heightPx,
    widthInches: options.widthInches,
    heightInches: Number((heightPx / THERMAL_STENCIL_DPI).toFixed(3)),
    dpi: THERMAL_STENCIL_DPI,
    mode: options.mode,
    mirror,
    rulerLabel: formatStencilSizeLabel(options.widthInches),
    glyphCount: layout.glyphCount,
    outlined: true
  }
}

export async function generateThermalStencilFromFontData(
  fontData: ArrayBuffer | Uint8Array,
  options: ThermalStencilOptions
): Promise<ThermalStencilResult> {
  const font = await parseOutlinedFont(fontData)
  return buildThermalStencilSvgFromFont(font, options)
}

export async function generateThermalStencilFromUrl(
  fontUrl: string,
  options: ThermalStencilOptions
): Promise<ThermalStencilResult> {
  const response = await fetch(fontUrl)
  if (!response.ok) {
    throw new Error('Local outline font file is unavailable for thermal stencil generation.')
  }
  const buffer = await response.arrayBuffer()
  return generateThermalStencilFromFontData(buffer, options)
}

export async function generateThermalStencilFromFile(
  file: File,
  options: ThermalStencilOptions
): Promise<ThermalStencilResult> {
  const buffer = await file.arrayBuffer()
  return generateThermalStencilFromFontData(buffer, options)
}
