import { escapeHtml } from '@/lib/sanitize'
import type { CurveMode, FrameMode, TextEffectMode } from '@/lib/studio-presets'

export type SvgExportOptions = {
  text: string
  fontFamily: string
  fontUrl?: string
  fontSize: number
  letterSpacing: number
  lineHeight: number
  inkColor: string
  gradientStops?: [string, string, string]
  strokeColor?: string
  strokeWidth?: number
  backgroundColor: string
  transparent: boolean
  padding: number
  curve: CurveMode
  frame: FrameMode
  effect: TextEffectMode
  mirror?: boolean
}

function splitLines(text: string): string[] {
  const clean = text.trim() ? text : 'OldFont.net'
  return clean.split(/\r?\n/)
}

function buildFrameMarkup(
  frame: FrameMode,
  width: number,
  height: number,
  accent: string
): string {
  if (frame === 'none') return ''
  if (frame === 'vintage-flourish') {
    return `<rect x="14" y="14" width="${width - 28}" height="${height - 28}" rx="12" fill="none" stroke="${accent}" stroke-width="2" />
    <rect x="22" y="22" width="${width - 44}" height="${height - 44}" rx="8" fill="none" stroke="${accent}" stroke-width="0.75" stroke-dasharray="4 3" />`
  }
  if (frame === 'gothic-border') {
    return `<rect x="12" y="12" width="${width - 24}" height="${height - 24}" fill="none" stroke="${accent}" stroke-width="3" />
    <path d="M 12 36 L 36 12 M ${width - 36} 12 L ${width - 12} 36 M 12 ${height - 36} L 36 ${height - 12} M ${width - 36} ${height - 12} L ${width - 12} ${height - 36}" stroke="${accent}" stroke-width="2.5" />`
  }
  if (frame === 'wanted-poster') {
    return `<rect x="10" y="10" width="${width - 20}" height="${height - 20}" fill="none" stroke="${accent}" stroke-width="4" />
    <line x1="28" y1="32" x2="${width - 28}" y2="32" stroke="${accent}" stroke-width="2" />
    <line x1="28" y1="${height - 32}" x2="${width - 28}" y2="${height - 32}" stroke="${accent}" stroke-width="2" />`
  }
  if (frame === 'stamp-circle') {
    const cx = width / 2
    const cy = height / 2
    const r = Math.min(width, height) / 2 - 14
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${accent}" stroke-width="3" />
    <circle cx="${cx}" cy="${cy}" r="${Math.max(10, r - 8)}" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="5 3" />`
  }
  if (frame === 'tattoo-ribbon') {
    return `<path d="M 28 24 L ${width - 28} 24 M 28 ${height - 24} L ${width - 28} ${height - 24}" stroke="${accent}" stroke-width="2" />
    <circle cx="${width / 2}" cy="24" r="4" fill="${accent}" />
    <circle cx="${width / 2}" cy="${height - 24}" r="4" fill="${accent}" />`
  }
  if (frame === 'win95-window') {
    return `<rect x="6" y="6" width="${width - 12}" height="${height - 12}" fill="none" stroke="#ffffff" stroke-width="2" />
    <rect x="8" y="8" width="${width - 16}" height="24" fill="#000080" />
    <rect x="16" y="15" width="52" height="10" fill="#ffffff" />
    <rect x="${width - 30}" y="14" width="12" height="12" fill="#c0c0c0" />`
  }
  return ''
}

export async function generateVectorSvgString(options: SvgExportOptions): Promise<{
  svg: string
  outlined: boolean
}> {
  const lines = splitLines(options.text)
  const maxLen = Math.max(...lines.map(l => l.length), 6)
  const lineStep = options.fontSize * options.lineHeight
  const contentWidth = Math.max(320, Math.round(maxLen * (options.fontSize * 0.62 + Math.max(0, options.letterSpacing))))
  const curveExtra = options.curve === 'straight' ? 0 : Math.round(options.fontSize * 1.4)
  const contentHeight = Math.max(120, Math.round(lines.length * lineStep + curveExtra))
  const width = contentWidth + options.padding * 2
  const height = contentHeight + options.padding * 2

  const isStencil = options.effect === 'tattoo-stencil'
  const isOutline = options.effect === 'outline-only' || isStencil
  const fillColor = isStencil ? '#ffffff' : isOutline ? 'none' : options.inkColor
  const strokeColor = isStencil
    ? '#000000'
    : options.strokeColor || (isOutline ? options.inkColor : 'none')
  const strokeWidth = isStencil ? Math.max(1.8, options.strokeWidth || 2) : options.strokeWidth || (isOutline ? 1.5 : 0)

  const bgRect =
    options.transparent && !isStencil
      ? ''
      : `<rect width="100%" height="100%" fill="${isStencil ? '#ffffff' : escapeHtml(options.backgroundColor)}" />`

  const defsParts: string[] = []
  let fillAttr = escapeHtml(fillColor)
  if (!isOutline && !isStencil && options.gradientStops) {
    defsParts.push(`<linearGradient id="inkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${options.gradientStops[0]}" />
      <stop offset="50%" stop-color="${options.gradientStops[1]}" />
      <stop offset="100%" stop-color="${options.gradientStops[2]}" />
    </linearGradient>`)
    fillAttr = 'url(#inkGrad)'
  }

  // Try real opentype.js glyph-to-path outlining when a local TTF URL is available and curve is straight
  if (typeof window !== 'undefined' && options.fontUrl && options.curve === 'straight') {
    try {
      const opentype = await import('opentype.js')
      const response = await fetch(options.fontUrl)
      if (response.ok) {
        const buffer = await response.arrayBuffer()
        const font = opentype.parse(buffer)
        const pathMarkups: string[] = []
        let widest = 0

        const renderedLines = lines.map((line, index) => {
          const y = options.padding + options.fontSize + index * lineStep
          const path = font.getPath(line, options.padding, y, options.fontSize, {
            letterSpacing: options.letterSpacing / Math.max(options.fontSize, 1)
          })
          const box = path.getBoundingBox()
          const lineW = Math.max(0, box.x2 - box.x1)
          widest = Math.max(widest, lineW)
          return { path, lineW, box }
        })

        const actualWidth = Math.max(240, Math.ceil(widest + options.padding * 2 + 12))
        const actualHeight = Math.max(120, Math.ceil(lines.length * lineStep + options.padding * 2 + options.fontSize * 0.35))

        for (const item of renderedLines) {
          const offsetX = Math.max(0, (actualWidth - item.lineW) / 2 - item.box.x1)
          if (options.effect === 'retro-3d' || options.effect === 'vintage-shadow') {
            const shadowDepth = options.effect === 'retro-3d' ? 4 : 2
            pathMarkups.push(
              `<g transform="translate(${(offsetX + shadowDepth).toFixed(1)}, ${shadowDepth})"><path d="${item.path.toPathData(2)}" fill="rgba(0,0,0,0.28)" /></g>`
            )
          }
          pathMarkups.push(
            `<g transform="translate(${offsetX.toFixed(1)}, 0)"><path d="${item.path.toPathData(2)}" fill="${fillAttr}" stroke="${escapeHtml(strokeColor)}" stroke-width="${strokeWidth}" stroke-linejoin="round" /></g>`
          )
        }

        const mirrorTransform = options.mirror ? ` transform="translate(${actualWidth}, 0) scale(-1, 1)"` : ''
        const frameMarkup = isStencil ? '' : buildFrameMarkup(options.frame, actualWidth, actualHeight, options.inkColor)
        const bgActual =
          options.transparent && !isStencil
            ? ''
            : `<rect width="100%" height="100%" fill="${isStencil ? '#ffffff' : escapeHtml(options.backgroundColor)}" />`

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${actualWidth} ${actualHeight}" width="${actualWidth}" height="${actualHeight}">
  ${defsParts.length ? `<defs>${defsParts.join('')}</defs>` : ''}
  ${bgActual}
  <g${mirrorTransform}>
    ${frameMarkup}
    ${pathMarkups.join('\n    ')}
  </g>
</svg>`
        return { svg, outlined: true }
      }
    } catch (error) {
      console.warn('Opentype outlining fallback to SVG text:', error)
    }
  }

  let textBody = ''
  if (options.curve !== 'straight') {
    const joined = escapeHtml(lines.join(' · '))
    const midX = width / 2
    const baseY = height / 2 + options.fontSize * 0.25
    const arcLift = Math.round(options.fontSize * 1.15)
    let pathD = `M ${options.padding} ${baseY} Q ${midX} ${baseY - arcLift} ${width - options.padding} ${baseY}`
    if (options.curve === 'arch-down') {
      pathD = `M ${options.padding} ${baseY - arcLift * 0.4} Q ${midX} ${baseY + arcLift * 0.9} ${width - options.padding} ${baseY - arcLift * 0.4}`
    } else if (options.curve === 'wave') {
      pathD = `M ${options.padding} ${baseY} C ${width * 0.33} ${baseY - arcLift * 0.75}, ${width * 0.66} ${baseY + arcLift * 0.75}, ${width - options.padding} ${baseY}`
    } else if (options.curve === 'circle-badge') {
      const r = Math.min(width, height) * 0.34
      pathD = `M ${midX - r} ${height / 2 + 12} A ${r} ${r} 0 1 1 ${midX + r} ${height / 2 + 12}`
    }
    defsParts.push(`<path id="curvePath" d="${pathD}" />`)
    textBody = `<text font-family="${escapeHtml(options.fontFamily)}" font-size="${options.fontSize}" letter-spacing="${options.letterSpacing}px" fill="${fillAttr}" stroke="${escapeHtml(strokeColor)}" stroke-width="${strokeWidth}" text-anchor="middle">
      <textPath href="#curvePath" startOffset="50%">${joined}</textPath>
    </text>`
  } else {
    textBody = lines
      .map((line, i) => {
        const y = options.padding + options.fontSize + i * lineStep
        return `<text x="50%" y="${y}" text-anchor="middle" font-family="${escapeHtml(options.fontFamily)}" font-size="${options.fontSize}" letter-spacing="${options.letterSpacing}px" fill="${fillAttr}" stroke="${escapeHtml(strokeColor)}" stroke-width="${strokeWidth}">${escapeHtml(line)}</text>`
      })
      .join('\n    ')
  }

  const mirrorTransform = options.mirror ? ` transform="translate(${width}, 0) scale(-1, 1)"` : ''
  const frameMarkup = isStencil ? '' : buildFrameMarkup(options.frame, width, height, options.inkColor)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  ${defsParts.length ? `<defs>${defsParts.join('')}</defs>` : ''}
  ${bgRect}
  <g${mirrorTransform}>
    ${frameMarkup}
    ${textBody}
  </g>
</svg>`

  return { svg, outlined: false }
}

export function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a')
  link.download = filename
  link.href = href
  link.click()
}

export function downloadSvgFile(svg: string, filename: string) {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  if (typeof window !== 'undefined') {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
