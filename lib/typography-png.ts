import {
  layoutOutlinedText,
  parseOutlinedFont
} from '@/lib/outlined-text'
import type { CurveMode } from '@/lib/studio-presets'

export const FREE_PREVIEW_PNG_WIDTH = 1200
export const PRO_4K_PNG_WIDTH = 3840
export const PRO_4K_DPI = 300
export const FREE_PREVIEW_WATERMARK_TEXT = 'OldFont.net Free Preview'

export type TypographyPngSpec = {
  width: number
  watermark: boolean
  dpi: number
  label: string
}

export function getTypographyPngSpec(isPro: boolean): TypographyPngSpec {
  if (isPro) {
    return {
      width: PRO_4K_PNG_WIDTH,
      watermark: false,
      dpi: PRO_4K_DPI,
      label: '4K 300DPI watermark-free transparent PNG (3840px)'
    }
  }
  return {
    width: FREE_PREVIEW_PNG_WIDTH,
    watermark: true,
    dpi: 96,
    label: 'Free transparent preview PNG (1200px with light watermark)'
  }
}

export type RenderTypographyPngOptions = {
  fontData: ArrayBuffer | Uint8Array
  text: string
  isPro: boolean
  inkColor?: string
  letterSpacing?: number
  lineHeight?: number
  curve?: CurveMode
  marginRatio?: number
}

export type RenderedTypographyPng = {
  dataUrl: string
  width: number
  height: number
  watermark: boolean
  spec: TypographyPngSpec
}

function drawWatermark(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save()
  ctx.globalAlpha = 0.22
  ctx.fillStyle = '#4b5563'
  const fontSize = Math.max(20, Math.round(width * 0.032))
  ctx.font = `600 ${fontSize}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-Math.PI / 9)
  ctx.fillText(FREE_PREVIEW_WATERMARK_TEXT, 0, 0)
  ctx.restore()
}

export async function renderTransparentTypographyPng(
  options: RenderTypographyPngOptions
): Promise<RenderedTypographyPng> {
  const spec = getTypographyPngSpec(options.isPro)
  const font = await parseOutlinedFont(options.fontData)
  const marginRatio = options.marginRatio ?? 0.04
  const margin = Math.round(spec.width * marginRatio)
  const availableWidth = spec.width - margin * 2
  const baseLetterSpacing = options.letterSpacing ?? 0
  const baseLayout = layoutOutlinedText(font, {
    text: options.text,
    fontSize: 100,
    letterSpacing: baseLetterSpacing,
    lineHeight: options.lineHeight ?? 1.15,
    curve: options.curve ?? 'straight'
  })
  const scale = availableWidth / Math.max(baseLayout.width, 1)
  const layout = layoutOutlinedText(font, {
    text: options.text,
    fontSize: Math.max(12, 100 * scale),
    letterSpacing: baseLetterSpacing * scale,
    lineHeight: options.lineHeight ?? 1.15,
    curve: options.curve ?? 'straight'
  })

  const width = spec.width
  const height = Math.max(1, Math.ceil(layout.height + margin * 2))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = options.inkColor ?? '#111827'
  const offsetX = margin - layout.minX
  const offsetY = margin - layout.minY

  for (const item of layout.items) {
    const path2d = new Path2D(item.d)
    ctx.save()
    ctx.transform(
      item.matrix.a,
      item.matrix.b,
      item.matrix.c,
      item.matrix.d,
      item.matrix.e + offsetX,
      item.matrix.f + offsetY
    )
    ctx.fill(path2d)
    ctx.restore()
  }

  if (spec.watermark) {
    drawWatermark(ctx, width, height)
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width,
    height,
    watermark: spec.watermark,
    spec
  }
}
