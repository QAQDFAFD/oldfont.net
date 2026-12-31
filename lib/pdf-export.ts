function asciiBytes(text: string): Uint8Array {
  const out = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i += 1) out[i] = text.charCodeAt(i) & 0xff
  return out
}

function padOffset(offset: number): string {
  return String(offset).padStart(10, '0')
}

/**
 * Builds a single-page PDF embedding a JPEG at exact physical page dimensions.
 * Used for 300DPI mirrored thermal tattoo stencils (MediaBox in points = inches * 72).
 */
export function buildPdfFromJpeg(input: {
  jpegBytes: Uint8Array
  pixelWidth: number
  pixelHeight: number
  widthInches: number
  heightInches: number
}): Uint8Array {
  const mediaWidthPt = Number((input.widthInches * 72).toFixed(2))
  const mediaHeightPt = Number((input.heightInches * 72).toFixed(2))
  const contentStream = `q\n${mediaWidthPt} 0 0 ${mediaHeightPt} 0 0 cm\n/Im0 Do\nQ\n`
  const contentBytes = asciiBytes(contentStream)

  const chunks: Uint8Array[] = []
  const offsets: number[] = [0]
  let cursor = 0

  const push = (data: Uint8Array | string) => {
    const bytes = typeof data === 'string' ? asciiBytes(data) : data
    chunks.push(bytes)
    cursor += bytes.length
  }
  const beginObj = (id: number) => {
    offsets[id] = cursor
    push(`${id} 0 obj\n`)
  }
  const endObj = () => push('endobj\n')

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')

  beginObj(1)
  push('<< /Type /Catalog /Pages 2 0 R >>\n')
  endObj()

  beginObj(2)
  push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n')
  endObj()

  beginObj(3)
  push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${mediaWidthPt} ${mediaHeightPt}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\n`
  )
  endObj()

  beginObj(4)
  push(`<< /Length ${contentBytes.length} >>\nstream\n`)
  push(contentBytes)
  push('endstream\n')
  endObj()

  beginObj(5)
  push(
    `<< /Type /XObject /Subtype /Image /Width ${input.pixelWidth} /Height ${input.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${input.jpegBytes.length} >>\nstream\n`
  )
  push(input.jpegBytes)
  push('\nendstream\n')
  endObj()

  const xrefOffset = cursor
  push(`xref\n0 6\n0000000000 65535 f \n`)
  for (let id = 1; id <= 5; id += 1) {
    push(`${padOffset(offsets[id])} 00000 n \n`)
  }
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`)

  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  const result = new Uint8Array(totalLength)
  let writeAt = 0
  for (const chunk of chunks) {
    result.set(chunk, writeAt)
    writeAt += chunk.length
  }
  return result
}

function svgToImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not rasterize SVG for print export.'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

export async function rasterizeSvgToCanvas(
  svg: string,
  widthPx: number,
  heightPx: number
): Promise<HTMLCanvasElement> {
  const img = await svgToImage(svg)
  const canvas = document.createElement('canvas')
  canvas.width = widthPx
  canvas.height = heightPx
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, widthPx, heightPx)
  ctx.drawImage(img, 0, 0, widthPx, heightPx)
  return canvas
}

export async function svgToPngDataUrl(
  svg: string,
  widthPx: number,
  heightPx: number
): Promise<string> {
  const canvas = await rasterizeSvgToCanvas(svg, widthPx, heightPx)
  return canvas.toDataURL('image/png')
}

export async function svgToJpegBytes(
  svg: string,
  widthPx: number,
  heightPx: number
): Promise<Uint8Array> {
  const canvas = await rasterizeSvgToCanvas(svg, widthPx, heightPx)
  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.95)
  )
  if (!blob) throw new Error('Could not encode JPEG for print PDF.')
  return new Uint8Array(await blob.arrayBuffer())
}

export async function buildThermalStencilPdf(input: {
  svg: string
  widthPx: number
  heightPx: number
  widthInches: number
  heightInches: number
}): Promise<Uint8Array> {
  const jpegBytes = await svgToJpegBytes(input.svg, input.widthPx, input.heightPx)
  return buildPdfFromJpeg({
    jpegBytes,
    pixelWidth: input.widthPx,
    pixelHeight: input.heightPx,
    widthInches: input.widthInches,
    heightInches: input.heightInches
  })
}
