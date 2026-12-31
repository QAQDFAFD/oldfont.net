import { keySolidBackgroundToTransparent, type KeyBackgroundMode } from '@/lib/alpha-matte'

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

export type GlyphReferenceOptions = {
  text: string
  fontFamilyCss: string
  mode: 'white-on-black' | 'black-on-white'
  width?: number
  height?: number
  maxChars?: number
  host?: HTMLElement | null
}

export async function createGlyphReferenceDataUrl(
  options: GlyphReferenceOptions
): Promise<{ dataUrl: string; width: number; height: number; text: string }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready
  }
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
  ctx.fillStyle = dark ? '#000000' : '#FFFFFF'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = dark ? '#FFFFFF' : '#000000'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const computedFamily = resolveFontFamilyForCanvas(options.fontFamilyCss, options.host)
  const lines = cleanText.split(/\r?\n/)
  const maxWidth = width * 0.84
  const maxLineHeightTotal = height * 0.72
  let fontSize = Math.round(height * 0.42)
  const setFont = (size: number) => {
    ctx.font = `400 ${size}px ${computedFamily}`
  }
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

  return { dataUrl: canvas.toDataURL('image/png'), width, height, text: cleanText }
}

export async function createTattooGlyphReferenceDataUrl(options: {
  text: string
  fontFamilyCss: string
  maxChars?: number
  host?: HTMLElement | null
}): Promise<{ dataUrl: string; width: number; height: number; text: string }> {
  return createGlyphReferenceDataUrl({
    text: options.text,
    fontFamilyCss: options.fontFamilyCss,
    mode: 'black-on-white',
    width: 1280,
    height: 480,
    maxChars: options.maxChars ?? 40,
    host: options.host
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
