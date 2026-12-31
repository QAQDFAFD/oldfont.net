import { keySolidBackgroundToTransparent, type KeyBackgroundMode } from '@/lib/alpha-matte'
import type { OpentypeFont } from '@/lib/outlined-text'
import { getLocalOutlineFontUrl } from '@/lib/studio-presets'

export const TATTOO_PHOTO_MAX_EDGE = 1536
export const PREVIEW_WATERMARK_TEXT = 'OldFont.net Preview'

export function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load image.'))
    img.src = src
  })
}

async function fileOrBlobToDataUrl(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read image file.'))
    }
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.readAsDataURL(blob)
  })
}

export async function compressImageToDataUrl(
  file: Blob,
  maxEdge = TATTOO_PHOTO_MAX_EDGE,
  quality = 0.86
): Promise<{ dataUrl: string; width: number; height: number; mimeType: string }> {
  const rawDataUrl = await fileOrBlobToDataUrl(file)
  const img = await loadImageFromSrc(rawDataUrl)
  const sourceWidth = img.naturalWidth || img.width
  const sourceHeight = img.naturalHeight || img.height
  if (!sourceWidth || !sourceHeight) throw new Error('Image has invalid dimensions.')
  const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight))
  const width = Math.max(1, Math.round(sourceWidth * scale))
  const height = Math.max(1, Math.round(sourceHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  return { dataUrl, width, height, mimeType: 'image/jpeg' }
}

export async function fetchImageUrlToCompressedDataUrl(
  url: string,
  maxEdge = TATTOO_PHOTO_MAX_EDGE
): Promise<{ dataUrl: string; width: number; height: number; mimeType: string }> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load sample photo.')
  const blob = await response.blob()
  return compressImageToDataUrl(blob, maxEdge)
}

export function resolveFontFamilyForCanvas(fontFamilyCss: string, host?: HTMLElement | null): string {
  if (typeof document === 'undefined') return 'serif'
  const parent = host ?? document.body
  const probe = document.createElement('span')
  probe.style.fontFamily = fontFamilyCss
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  parent.appendChild(probe)
  const computed = getComputedStyle(probe).fontFamily || 'serif'
  parent.removeChild(probe)
  return computed
}

export type GlyphReferenceEngine = 'opentype' | 'canvas-fallback'

export type GlyphReferenceOptions = {
  text: string
  fontFamilyCss: string
  mode: 'white-on-black' | 'black-on-white'
  width?: number
  height?: number
  maxChars?: number
  host?: HTMLElement | null
  /** One of the 24 local hosted font IDs; resolves to /fonts/<file>.ttf for opentype path drawing. */
  fontId?: string
  /** Explicit local TTF/OTF URL (e.g. /fonts/UnifrakturCook-Bold.ttf). */
  fontUrl?: string | null
  /** Uploaded local .ttf/.otf bytes; takes priority over fontUrl/fontId. */
  fontData?: ArrayBuffer | Uint8Array | null
  /** Correct weight used only by the canvas fillText fallback when no local TTF is available. */
  fontWeight?: number
}

export type GlyphReferenceResult = {
  dataUrl: string
  width: number
  height: number
  text: string
  engine: GlyphReferenceEngine
  fontSource?: string
}

export type GlyphReferenceOpentypeDrawResult = {
  engine: 'opentype'
  fontSize: number
  lineCount: number
  glyphCount: number
  bounds: {
    width: number
    height: number
    minX: number
    minY: number
    maxX: number
    maxY: number
  }
}

const fetchedGlyphFontCache = new Map<string, Promise<ArrayBuffer>>()
const parsedGlyphFontCache = new Map<string, Promise<OpentypeFont>>()

export function inferCanvasFontWeight(options: {
  fontWeight?: number
  fontFamilyCss?: string
}): number {
  if (typeof options.fontWeight === 'number' && Number.isFinite(options.fontWeight) && options.fontWeight >= 100) {
    return Math.round(options.fontWeight)
  }
  const family = (options.fontFamilyCss || '').toLowerCase()
  if (
    family.includes('blackletter') ||
    family.includes('unifrakturcook') ||
    family.includes('old english') ||
    family.includes('bold')
  ) {
    return 700
  }
  return 400
}

async function resolveGlyphReferenceFont(
  options: GlyphReferenceOptions
): Promise<{ font: OpentypeFont; source: string } | null> {
  const { parseOutlinedFont } = await import('@/lib/outlined-text')

  if (options.fontData) {
    try {
      return {
        font: await parseOutlinedFont(options.fontData),
        source: 'uploaded-local-font'
      }
    } catch {
      return null
    }
  }

  const fontUrl = options.fontUrl || (options.fontId ? getLocalOutlineFontUrl(options.fontId) : null)
  if (!fontUrl) return null

  let parsedPromise = parsedGlyphFontCache.get(fontUrl)
  if (!parsedPromise) {
    let bufferPromise = fetchedGlyphFontCache.get(fontUrl)
    if (!bufferPromise) {
      bufferPromise = fetch(fontUrl).then(async response => {
        if (!response.ok) throw new Error(`Local outline font request failed (${response.status})`)
        return await response.arrayBuffer()
      })
      fetchedGlyphFontCache.set(fontUrl, bufferPromise)
    }
    parsedPromise = bufferPromise.then(buffer => parseOutlinedFont(buffer))
    parsedGlyphFontCache.set(fontUrl, parsedPromise)
  }

  try {
    return { font: await parsedPromise, source: fontUrl }
  } catch {
    parsedGlyphFontCache.delete(fontUrl)
    fetchedGlyphFontCache.delete(fontUrl)
    return null
  }
}

/**
 * Draws the Step 1 high-contrast glyph reference directly from opentype.js outlines
 * via font.getPath(...).draw(ctx) — pixel-identical glyph geometry to the outlined SVG export,
 * with zero @font-face lazy-load or 400/700 weight fallback risk.
 */
export function drawOpentypeGlyphReference(
  ctx: CanvasRenderingContext2D,
  font: OpentypeFont,
  text: string,
  width: number,
  height: number,
  fillColor: string
): GlyphReferenceOpentypeDrawResult {
  const getPath = font.getPath?.bind(font)
  if (!getPath) throw new Error('This font cannot be drawn via opentype.js getPath.')

  const sourceText = text.trim() ? text : 'OldFont'
  const lines = sourceText.replace(/\r/g, '').split('\n')
  const renderOptions = {
    kerning: false,
    letterSpacing: 0,
    hinting: false,
    drawSVG: false,
    drawLayers: false
  }
  const lineHeightMultiplier = 1.15
  const baseFontSize = 100

  const measureAt = (fontSize: number) => {
    const entries = lines.map((line, index) => {
      const path = getPath(line, 0, 0, fontSize, renderOptions)
      const box = path.getBoundingBox()
      const shift = index * fontSize * lineHeightMultiplier
      return { line, box, shift }
    })
    let minX = Number.POSITIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY
    for (const entry of entries) {
      minX = Math.min(minX, entry.box.x1)
      maxX = Math.max(maxX, entry.box.x2)
      minY = Math.min(minY, entry.box.y1 + entry.shift)
      maxY = Math.max(maxY, entry.box.y2 + entry.shift)
    }
    if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
      minX = 0
      minY = 0
      maxX = fontSize
      maxY = fontSize
    }
    return {
      entries,
      bounds: {
        minX,
        minY,
        maxX,
        maxY,
        width: Math.max(1, maxX - minX),
        height: Math.max(1, maxY - minY)
      }
    }
  }

  const baseMetrics = measureAt(baseFontSize)
  const maxWidth = width * 0.84
  const maxHeight = height * 0.72
  const scale = Math.min(maxWidth / baseMetrics.bounds.width, maxHeight / baseMetrics.bounds.height)
  const fontSize = Math.max(10, baseFontSize * scale)
  const finalMetrics = measureAt(fontSize)
  const topY = (height - finalMetrics.bounds.height) / 2
  const baselineDelta = topY - finalMetrics.bounds.minY

  let glyphCount = 0
  for (const entry of finalMetrics.entries) {
    const lineWidth = Math.max(0, entry.box.x2 - entry.box.x1)
    const xOffset = (width - lineWidth) / 2 - entry.box.x1
    const path = getPath(
      entry.line,
      xOffset,
      entry.shift + baselineDelta,
      fontSize,
      renderOptions
    )
    path.fill = fillColor
    path.draw(ctx)
    glyphCount += Array.from(entry.line).filter(char => char.trim().length > 0).length
  }

  return {
    engine: 'opentype',
    fontSize,
    lineCount: lines.length,
    glyphCount,
    bounds: {
      width: finalMetrics.bounds.width,
      height: finalMetrics.bounds.height,
      minX: finalMetrics.bounds.minX,
      minY: finalMetrics.bounds.minY + baselineDelta,
      maxX: finalMetrics.bounds.maxX,
      maxY: finalMetrics.bounds.maxY + baselineDelta
    }
  }
}

async function drawCanvasFallbackGlyphReference(
  ctx: CanvasRenderingContext2D,
  options: GlyphReferenceOptions,
  cleanText: string,
  width: number,
  height: number,
  fillColor: string
): Promise<void> {
  const computedFamily = resolveFontFamilyForCanvas(options.fontFamilyCss, options.host)
  const fontWeight = inferCanvasFontWeight({
    fontWeight: options.fontWeight,
    fontFamilyCss: `${options.fontFamilyCss} ${computedFamily}`
  })
  const lines = cleanText.split(/\r?\n/)
  let fontSize = Math.round(height * 0.42)
  const maxWidth = width * 0.84
  const maxLineHeightTotal = height * 0.72
  const setFont = (size: number) => {
    ctx.font = `${fontWeight} ${size}px ${computedFamily}`
  }

  // Explicitly trigger @font-face loading at the exact weight + glyph text before measuring/drawing.
  if (typeof document !== 'undefined' && document.fonts) {
    const loadTargets = Array.from(new Set([fontSize, 48, 24]))
    try {
      await Promise.all(
        loadTargets.map(size =>
          document.fonts.load(`${fontWeight} ${size}px ${computedFamily}`, cleanText)
        )
      )
    } catch {
      // Continue with the fallback stack if the FontFaceSet API rejects.
    }
    try {
      await document.fonts.ready
    } catch {
      // Ignore font readiness errors.
    }
  }

  ctx.fillStyle = fillColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  setFont(fontSize)
  let widest = Math.max(...lines.map(line => ctx.measureText(line).width), 1)
  while (widest > maxWidth && fontSize > 24) {
    fontSize = Math.max(24, Math.floor(fontSize * 0.92))
    setFont(fontSize)
    widest = Math.max(...lines.map(line => ctx.measureText(line).width), 1)
  }
  while (fontSize * lines.length * 1.15 > maxLineHeightTotal && fontSize > 24) {
    fontSize = Math.max(24, Math.floor(fontSize * 0.92))
    setFont(fontSize)
  }
  const lineStep = fontSize * 1.12
  const startY = height / 2 - ((lines.length - 1) * lineStep) / 2
  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineStep)
  })
}

export async function createGlyphReferenceDataUrl(
  options: GlyphReferenceOptions
): Promise<GlyphReferenceResult> {
  const cleanText = Array.from(options.text.trim() || 'OldFont')
    .slice(0, options.maxChars ?? 32)
    .join('')
  const width = options.width ?? 1280
  const height = options.height ?? 720
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')

  const dark = options.mode === 'white-on-black'
  const fillColor = dark ? '#FFFFFF' : '#000000'
  ctx.fillStyle = dark ? '#000000' : '#FFFFFF'
  ctx.fillRect(0, 0, width, height)

  let engine: GlyphReferenceEngine = 'canvas-fallback'
  let fontSource: string | undefined
  const resolvedFont = await resolveGlyphReferenceFont(options)
  if (resolvedFont) {
    try {
      drawOpentypeGlyphReference(ctx, resolvedFont.font, cleanText, width, height, fillColor)
      engine = 'opentype'
      fontSource = resolvedFont.source
    } catch (error) {
      console.warn(
        'Opentype glyph reference drawing failed; falling back to explicitly loaded canvas font:',
        error instanceof Error ? error.message : 'unknown error'
      )
    }
  }

  if (engine !== 'opentype') {
    await drawCanvasFallbackGlyphReference(ctx, options, cleanText, width, height, fillColor)
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width,
    height,
    text: cleanText,
    engine,
    fontSource
  }
}

export async function createTattooGlyphReferenceDataUrl(options: {
  text: string
  fontFamilyCss: string
  maxChars?: number
  host?: HTMLElement | null
  fontId?: string
  fontUrl?: string | null
  fontData?: ArrayBuffer | Uint8Array | null
  fontWeight?: number
}): Promise<GlyphReferenceResult> {
  return createGlyphReferenceDataUrl({
    text: options.text,
    fontFamilyCss: options.fontFamilyCss,
    mode: 'black-on-white',
    width: 1280,
    height: 480,
    maxChars: options.maxChars ?? 40,
    host: options.host,
    fontId: options.fontId,
    fontUrl: options.fontUrl,
    fontData: options.fontData,
    fontWeight: options.fontWeight
  })
}

export async function processGeneratedImageToTransparent(input: {
  dataUrl: string
  background: KeyBackgroundMode
}): Promise<{
  transparentDataUrl: string
  showcaseDataUrl: string
  width: number
  height: number
}> {
  const img = await loadImageFromSrc(input.dataUrl)
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')
  ctx.drawImage(img, 0, 0, width, height)
  const showcaseDataUrl = canvas.toDataURL('image/png')
  const sourceData = ctx.getImageData(0, 0, width, height)
  const keyed = keySolidBackgroundToTransparent(
    { data: sourceData.data, width, height },
    { background: input.background, threshold: 16, feather: 58, decontaminate: true }
  )

  // Crop transparent PNG to the visible bounds (with small padding) for a clean cutout asset.
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  const keyedData = keyed.image.data
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = keyedData[(y * width + x) * 4 + 3]
      if (alpha > 16) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    minX = 0
    minY = 0
    maxX = width - 1
    maxY = height - 1
  }
  const pad = Math.round(Math.min(width, height) * 0.02)
  const cropX = Math.max(0, minX - pad)
  const cropY = Math.max(0, minY - pad)
  const cropW = Math.max(1, Math.min(width, maxX + pad + 1) - cropX)
  const cropH = Math.max(1, Math.min(height, maxY + pad + 1) - cropY)

  const fullCanvas = document.createElement('canvas')
  fullCanvas.width = width
  fullCanvas.height = height
  const fullCtx = fullCanvas.getContext('2d')
  if (!fullCtx) throw new Error('Canvas 2D context is unavailable.')
  const imageData = fullCtx.createImageData(width, height)
  imageData.data.set(keyedData)
  fullCtx.putImageData(imageData, 0, 0)

  const croppedCanvas = document.createElement('canvas')
  croppedCanvas.width = cropW
  croppedCanvas.height = cropH
  const cropCtx = croppedCanvas.getContext('2d')
  if (!cropCtx) throw new Error('Canvas 2D context is unavailable.')
  cropCtx.drawImage(fullCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)

  return {
    transparentDataUrl: croppedCanvas.toDataURL('image/png'),
    showcaseDataUrl,
    width: cropW,
    height: cropH
  }
}

export async function applyPreviewWatermark(
  dataUrl: string,
  text = PREVIEW_WATERMARK_TEXT
): Promise<string> {
  const img = await loadImageFromSrc(dataUrl)
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')
  ctx.drawImage(img, 0, 0, width, height)

  ctx.save()
  ctx.globalAlpha = 0.24
  ctx.fillStyle = '#111827'
  const fontSize = Math.max(16, Math.round(Math.min(width, height) * 0.055))
  ctx.font = `700 ${fontSize}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-Math.PI / 9)
  const stepX = Math.max(width * 0.42, 260)
  const stepY = Math.max(height * 0.24, 140)
  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.fillText(text, x, y)
    }
  }
  ctx.restore()
  return canvas.toDataURL('image/png')
}
