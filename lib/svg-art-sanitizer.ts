import { escapeHtml } from '@/lib/sanitize'
import type { TextEffectStylePreset } from '@/lib/studio-presets'

const BLOCKED_TAGS = [
  'script',
  'foreignObject',
  'iframe',
  'object',
  'embed',
  'applet',
  'style',
  'meta',
  'link',
  'base',
  'form',
  'input',
  'button',
  'textarea',
  'audio',
  'video',
  'canvas'
]

function extractSvgBlock(raw: string): string | null {
  if (!raw || typeof raw !== 'string') return null
  const cleaned = raw
    .replace(/```(?:svg|xml|html)?/gi, '')
    .replace(/```/g, '')
    .trim()
  const match = cleaned.match(/<svg\b[\s\S]*?<\/svg>/i)
  return match ? match[0] : null
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
}

function stripTagsAndCheckText(svg: string, expectedText?: string): boolean {
  if (!expectedText?.trim()) return true

  // Remove <title>, <desc>, <metadata> and tags to inspect visible text nodes
  const withoutHidden = svg
    .replace(/<(?:title|desc|metadata)\b[\s\S]*?<\/(?:title|desc|metadata)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')

  const normalizedVisible = decodeBasicEntities(withoutHidden)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

  const compactVisible = normalizedVisible.replace(/[^a-z0-9\u4e00-\u9fff]/g, '')
  const normalizedTarget = expectedText.trim().toLowerCase()
  const compactTarget = normalizedTarget.replace(/[^a-z0-9\u4e00-\u9fff]/g, '')

  if (!compactTarget) return true
  if (compactVisible.includes(compactTarget)) return true

  const tokens = normalizedTarget
    .split(/\s+/)
    .map(token => token.replace(/[^a-z0-9\u4e00-\u9fff]/g, ''))
    .filter(token => token.length >= 2)

  if (tokens.length === 0) return false
  return tokens.every(token => compactVisible.includes(token))
}

function prefixInternalIds(svg: string, prefix: string): string {
  const idMap = new Map<string, string>()
  const withPrefixedIds = svg.replace(
    /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi,
    (_match, dq?: string, sq?: string) => {
      const original = (dq ?? sq ?? '').trim()
      if (!original) return _match
      const safeId = original.startsWith(prefix)
        ? original
        : `${prefix}${original.replace(/[^a-zA-Z0-9_-]/g, '_')}`
      idMap.set(original, safeId)
      return `id="${safeId}"`
    }
  )

  if (idMap.size === 0) return withPrefixedIds

  return withPrefixedIds
    .replace(/url\(\s*['"]?#([^)'"\s]+)['"]?\s*\)/gi, (_m, refId: string) => {
      const mapped = idMap.get(refId) ?? refId
      return `url(#${mapped})`
    })
    .replace(
      /\b(xlink:href|href)\s*=\s*(?:"#(?!\s*$)([^"]+)"|'#(?!\s*$)([^']+)')/gi,
      (_m, attr: string, dq?: string, sq?: string) => {
        const refId = (dq ?? sq ?? '').trim()
        const mapped = idMap.get(refId) ?? refId
        return `${attr}="#${mapped}"`
      }
    )
}

function normalizeRootSvgTag(svg: string): string {
  return svg.replace(/^<svg\b([^>]*)>/i, (_full, rawAttrs: string) => {
    const cleanedAttrs = rawAttrs
      .replace(/\s+(?:width|height|viewBox|preserveAspectRatio|xmlns(?::xlink)?)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .trim()
    const extra = cleanedAttrs ? ` ${cleanedAttrs}` : ''
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 960 540" width="960" height="540" preserveAspectRatio="xMidYMid meet"${extra}>`
  })
}

export type SanitizeSvgResult = {
  ok: boolean
  svg: string | null
  reason?: string
}

export function sanitizeArtSvg(
  rawSvg: string,
  options?: { expectedText?: string; idPrefix?: string }
): SanitizeSvgResult {
  const extracted = extractSvgBlock(rawSvg)
  if (!extracted) {
    return { ok: false, svg: null, reason: 'missing_svg_root' }
  }

  let sanitized = extracted
  for (const tag of BLOCKED_TAGS) {
    const blockRegex = new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, 'gi')
    const selfCloseRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi')
    sanitized = sanitized.replace(blockRegex, '').replace(selfCloseRegex, '')
  }

  // Remove inline event handlers (onclick, onload, etc.)
  sanitized = sanitized.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')

  // Remove unsafe href/src or external http(s) URLs; keep only internal #id references
  sanitized = sanitized
    .replace(/\b(?:xlink:href|href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (match, dq?: string, sq?: string) => {
      const val = (dq ?? sq ?? '').trim()
      if (val.startsWith('#')) return match
      return ''
    })
    .replace(/url\(\s*['"]?(?!#)[^)]+\)/gi, 'none')
    .replace(/(?:javascript|vbscript|data:text\/html)\s*:/gi, '')

  // Reject unbalanced/empty SVG bodies
  if (!/<\/svg>\s*$/i.test(sanitized)) {
    return { ok: false, svg: null, reason: 'unclosed_svg' }
  }

  const hasShapesOrText = /<(?:text|tspan|path|rect|circle|polygon)\b/i.test(sanitized)
  if (!hasShapesOrText) {
    return { ok: false, svg: null, reason: 'empty_svg_geometry' }
  }

  if (!stripTagsAndCheckText(sanitized, options?.expectedText)) {
    return { ok: false, svg: null, reason: 'text_mismatch' }
  }

  const idPrefix = options?.idPrefix || `ofart_${Math.random().toString(36).slice(2, 8)}_`
  sanitized = normalizeRootSvgTag(sanitized)
  sanitized = prefixInternalIds(sanitized, idPrefix)

  return { ok: true, svg: sanitized }
}

type FallbackPresetSpec = {
  bgStart: string
  bgEnd: string
  stops: [string, string, string]
  stroke: string
  accent: string
  glowColor: string
}

const FALLBACK_SPECS: Record<TextEffectStylePreset, FallbackPresetSpec> = {
  'gold-foil': {
    bgStart: '#1f160d',
    bgEnd: '#090705',
    stops: ['#fff5cc', '#d4a64a', '#734b12'],
    stroke: '#f7d983',
    accent: '#c89b44',
    glowColor: '#e2b55a'
  },
  'carved-wood': {
    bgStart: '#2d1c10',
    bgEnd: '#120a05',
    stops: ['#e0b07a', '#a16434', '#4e2a11'],
    stroke: '#cfa06b',
    accent: '#b87946',
    glowColor: '#8d5324'
  },
  'gothic-chrome': {
    bgStart: '#1b2029',
    bgEnd: '#090b10',
    stops: ['#ffffff', '#9aa6b5', '#2c3544'],
    stroke: '#e5ecf5',
    accent: '#8a97aa',
    glowColor: '#9eb6d4'
  },
  'aged-letterpress': {
    bgStart: '#f5efe2',
    bgEnd: '#e6dbc5',
    stops: ['#352d25', '#1d1915', '#0d0b09'],
    stroke: '#5b4c3d',
    accent: '#8a6c4b',
    glowColor: '#b0916d'
  },
  'crimson-wax': {
    bgStart: '#26080d',
    bgEnd: '#0c0204',
    stops: ['#ff8d99', '#a61c2e', '#4d0611'],
    stroke: '#e95668',
    accent: '#c43245',
    glowColor: '#d9283f'
  },
  '90s-neon': {
    bgStart: '#120824',
    bgEnd: '#05040d',
    stops: ['#fff0ff', '#ff47c2', '#00e5ff'],
    stroke: '#ff70d9',
    accent: '#00e5ff',
    glowColor: '#ff3dc8'
  },
  'embroidered-patch': {
    bgStart: '#152032',
    bgEnd: '#090e18',
    stops: ['#fff6e3', '#e7be6b', '#a87c32'],
    stroke: '#e9d6ad',
    accent: '#c74337',
    glowColor: '#d4a64a'
  },
  'stone-engraving': {
    bgStart: '#ded7cb',
    bgEnd: '#bcb2a2',
    stops: ['#f7f3ec', '#9b9183', '#494239'],
    stroke: '#5e564c',
    accent: '#7d7365',
    glowColor: '#ffffff'
  }
}

export function buildFallbackArtSvg(options: {
  text: string
  preset: TextEffectStylePreset
  fontFamily: string
  transparent?: boolean
}): string {
  const text = (options.text || 'OldFont.net').trim().slice(0, 60)
  const spec = FALLBACK_SPECS[options.preset] ?? FALLBACK_SPECS['gold-foil']
  const safeFont = escapeHtml(options.fontFamily || "'UnifrakturMaguntia', Georgia, serif")
  const words = text.split(/\r?\n/)
  const lines = words.length > 1 ? words.slice(0, 3) : text.length > 16 ? splitTwoLines(text) : [text]
  const longest = Math.max(...lines.map(l => l.length), 6)
  const fontSize = Math.max(42, Math.min(118, Math.round(740 / Math.max(longest * 0.62, 5))))
  const prefix = `offb_${Math.random().toString(36).slice(2, 7)}_`

  const startY = lines.length === 1 ? 290 : 270 - ((lines.length - 1) * fontSize * 0.52)
  const lineGap = fontSize * 1.12

  const renderLines = (fill: string, dx = 0, dy = 0, extraAttrs = '') =>
    lines
      .map(
        (line, idx) =>
          `<text x="${480 + dx}" y="${Math.round(startY + idx * lineGap + dy)}" text-anchor="middle" dominant-baseline="middle" font-family="${safeFont}" font-size="${fontSize}" font-weight="700" fill="${fill}" ${extraAttrs}>${escapeHtml(line)}</text>`
      )
      .join('\n')

  const bgLayer = options.transparent
    ? ''
    : `<rect width="960" height="540" fill="url(#${prefix}bg)" />
       <rect width="960" height="540" fill="url(#${prefix}bg)" filter="url(#${prefix}grain)" opacity="0.22" />`

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 960 540" width="960" height="540" preserveAspectRatio="xMidYMid meet">
  <defs>
    <radialGradient id="${prefix}bg" cx="50%" cy="46%" r="70%">
      <stop offset="0%" stop-color="${spec.bgStart}" />
      <stop offset="100%" stop-color="${spec.bgEnd}" />
    </radialGradient>
    <linearGradient id="${prefix}metal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${spec.stops[0]}" />
      <stop offset="48%" stop-color="${spec.stops[1]}" />
      <stop offset="100%" stop-color="${spec.stops[2]}" />
    </linearGradient>
    <filter id="${prefix}grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="7" result="noise" />
      <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
      <feBlend in="SourceGraphic" in2="mono" mode="overlay" />
    </filter>
    <filter id="${prefix}bevel" x="-15%" y="-20%" width="130%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
      <feSpecularLighting in="blur" surfaceScale="5" specularConstant="0.85" specularExponent="22" lighting-color="${spec.stops[0]}" result="spec">
        <fePointLight x="260" y="90" z="220" />
      </feSpecularLighting>
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="specMask" />
      <feComposite in="SourceGraphic" in2="specMask" operator="arithmetic" k1="0" k2="1" k3="0.65" k4="0" result="lit" />
      <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000000" flood-opacity="0.58" />
    </filter>
  </defs>
  ${bgLayer}
  <g stroke="${spec.accent}" fill="none" opacity="0.68">
    <rect x="28" y="28" width="904" height="484" rx="14" stroke-width="1.6" />
    <rect x="38" y="38" width="884" height="464" rx="10" stroke-width="0.75" stroke-dasharray="6 4" />
    <path d="M 52 72 C 52 54 54 52 72 52 M 908 72 C 908 54 906 52 888 52 M 52 468 C 52 486 54 488 72 488 M 908 468 C 908 486 906 488 888 488" stroke-width="2.2" />
    <line x1="210" y1="88" x2="430" y2="88" stroke-width="1" />
    <line x1="530" y1="88" x2="750" y2="88" stroke-width="1" />
    <polygon points="480,79 489,88 480,97 471,88" fill="${spec.accent}" stroke="none" />
    <line x1="210" y1="452" x2="430" y2="452" stroke-width="1" />
    <line x1="530" y1="452" x2="750" y2="452" stroke-width="1" />
    <circle cx="480" cy="452" r="4" fill="${spec.accent}" stroke="none" />
  </g>
  <g opacity="0.38">
    ${renderLines(spec.stops[2], 3, 5)}
    ${renderLines(spec.stops[2], 2, 3)}
  </g>
  <g filter="url(#${prefix}bevel)">
    ${renderLines(`url(#${prefix}metal)`, 0, 0, `stroke="${spec.stroke}" stroke-width="1.4" letter-spacing="1.5"`)}
  </g>
</svg>`
}

function splitTwoLines(text: string): string[] {
  const words = text.trim().split(/\s+/)
  if (words.length <= 1) return [text]
  const mid = Math.ceil(words.length / 2)
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
}
