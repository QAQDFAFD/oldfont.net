import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard } from '@/lib/ai-guard'
import { callDeepSeekChat, parseDeepSeekJson } from '@/lib/deepseek'
import type { TextEffectStylePreset } from '@/lib/studio-presets'
import { buildFallbackArtSvg, sanitizeArtSvg } from '@/lib/svg-art-sanitizer'

export const maxDuration = 60

const STYLE_PROMPTS: Record<TextEffectStylePreset, { label: string; prompt: string }> = {
  'gold-foil': {
    label: '24K Embossed Gold Foil',
    prompt:
      'luxurious 24k embossed antique gold foil lettering with specular bevel lighting, warm parchment/obsidian radial depth, delicate hairline borders, and golden dust highlights'
  },
  'carved-wood': {
    label: 'Carved Oak Woodblock',
    prompt:
      'hand-carved aged dark oak woodblock typography with deep chisel bevels, warm wood grain turbulence texture, and tavern crest framing'
  },
  'gothic-chrome': {
    label: 'Gothic Liquid Chrome',
    prompt:
      'heavy mirror liquid chrome metal typography with dark obsidian studio reflections, razor-sharp silver specular highlights, and gothic blade accents'
  },
  'aged-letterpress': {
    label: '1890s Ink Letterpress',
    prompt:
      'authentic 1890s debossed black ink letterpress typography pressed into warm rag parchment with typographic rules, registration marks, and subtle fiber grain'
  },
  'crimson-wax': {
    label: 'Royal Crimson Wax Seal',
    prompt:
      'glossy deep crimson sealing wax typography with raised melted rim specular highlights, royal crest flourishes, and dark wine velvet backdrop'
  },
  '90s-neon': {
    label: '80s/90s Retro Neon Tube',
    prompt:
      'glowing retro glass neon tube lettering in electric magenta, violet, and cyan with multi-blur optical glow haloes and dark night horizon accents'
  },
  'embroidered-patch': {
    label: 'Vintage Varsity Embroidery',
    prompt:
      'detailed satin-stitched vintage varsity embroidery typography with stitched outline borders, twill texture filter, and athletic heritage stars'
  },
  'stone-engraving': {
    label: 'Roman Chiseled Marble',
    prompt:
      'deeply chiseled classical Roman inscription carved into veined travertine marble with crisp directional directional lighting and architectural border geometry'
  }
}

function resolveSvgFontStack(fontLabel: string, clientFamily?: string): string {
  const cleanClient = (clientFamily || '').replace(/[^\w\s,'"-]/g, '').trim()
  if (cleanClient && !cleanClient.includes('var(')) {
    return cleanClient.slice(0, 120)
  }
  const lower = fontLabel.toLowerCase()
  if (lower.includes('unifraktur') || lower.includes('old english') || lower.includes('fraktur') || lower.includes('pirata') || lower.includes('gothic')) {
    return "'UnifrakturMaguntia', 'Old English Text MT', Georgia, serif"
  }
  if (lower.includes('typewriter') || lower.includes('elite') || lower.includes('mono') || lower.includes('pixel')) {
    return "'Special Elite', 'Courier New', monospace"
  }
  if (lower.includes('script') || lower.includes('calligraphy') || lower.includes('eagle') || lower.includes('meddon') || lower.includes('monsieur')) {
    return "'Cormorant Garamond', 'Brush Script MT', Georgia, serif"
  }
  if (lower.includes('western') || lower.includes('rye') || lower.includes('wood')) {
    return "'Rye', Georgia, serif"
  }
  return "'Cinzel', 'Cormorant Garamond', Georgia, serif"
}

type DeepSeekSvgResponse = {
  svg?: string
  artDirectionNote?: string
}

export async function POST(request: NextRequest) {
  const guard = enforceAiGuard(request, 'textEffect')
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const body = (await request.json()) as {
      text?: string
      fontLabel?: string
      fontFamily?: string
      stylePreset?: TextEffectStylePreset
      customPrompt?: string
      transparent?: boolean
      quality?: 'preview' | 'hd'
    }

    const text = (body.text || '').trim().slice(0, 60)
    if (!text) {
      return NextResponse.json({ error: 'Please enter text to render.' }, { status: 400 })
    }

    const preset =
      body.stylePreset && STYLE_PROMPTS[body.stylePreset] ? body.stylePreset : 'gold-foil'
    const styleSpec = STYLE_PROMPTS[preset]
    const extraDirection = body.customPrompt?.trim().slice(0, 180) || ''
    const fontLabel = (body.fontLabel || 'Old English blackletter').trim().slice(0, 60)
    const fontFamily = resolveSvgFontStack(fontLabel, body.fontFamily)
    const transparent = Boolean(body.transparent)

    const systemPrompt = [
      'You are a master vector typographic illustrator and SVG lighting architect.',
      'Return strictly valid JSON with exact keys "svg" and "artDirectionNote", with zero markdown code fences.',
      'Your SVG must look like a museum-grade graphic artwork with layered 3D typography, genuine SVG <filter> bevel/specular/glow shaders, and symmetrical vector ornaments.'
    ].join(' ')

    const userPrompt = `Create a complete, self-contained SVG typographic artwork for the exact text: "${text}"

Composition & Canvas:
- Root element MUST have viewBox="0 0 960 540"
- Centerpiece text: Spell "${text}" with 100% EXACT spelling (never invent extra slogans or misspell any letter). If "${text}" has more than 14 characters, split cleanly onto 2 centered <text> lines; choose font-size (44-112px) so all characters fit comfortably inside x=95..865 without clipping.
- Font styling: font-family="${fontFamily}", font-weight="700", centered with text-anchor="middle" dominant-baseline="middle" around (480, 270).

Material & Lighting Style ("${styleSpec.label}"):
- Render as: ${styleSpec.prompt}
- ${transparent ? 'Backdrop: STRICTLY TRANSPARENT background — omit any full-canvas background <rect>.' : 'Backdrop: Include a full-canvas background <rect width="960" height="540"> with a rich multi-stop <radialGradient> plus a subtle <feTurbulence> texture overlay.'}
${extraDirection ? `- Creative motif requested by user: "${extraDirection}" — weave stylized vector ornaments (scrollwork, filigree, crest frames, laurels, geometric stars, blades, or waves) symmetrically around the typography.` : '- Add refined symmetrical vintage corner flourishes, hairline double-rule framing, and diamond or seal accents.'}

Required SVG Shader Techniques:
1. Build rich <defs> with unique semantic IDs: at least 2 multi-stop gradients (metal/ink face + sheen/backdrop) AND at least 1 real <filter> using <feGaussianBlur>, <feSpecularLighting> (or <feDiffuseLighting>), <feComposite>, or <feDropShadow> for tactile 3D relief/glow.
2. Render 2-3 offset 3D extrusion/shadow <text> layers underneath the main gradient-filled & filtered hero <text>, plus a crisp rim stroke.
3. STRICTLY FORBIDDEN: <script>, <style>, <foreignObject>, <image>, external URLs (http/https), or inline on* event attributes. Pure SVG shapes, paths, gradients, filters, and <text> only.

Return JSON:
{
  "svg": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 960 540\\">...</svg>",
  "artDirectionNote": "1 concise English summary of the shaders & ornaments generated (max 140 chars)."
}`

    const deepseekRaw = await callDeepSeekChat({
      systemPrompt,
      userPrompt,
      jsonMode: true,
      temperature: 0.72,
      maxTokens: 3200,
      timeoutMs: 42000
    })

    if (deepseekRaw) {
      const parsed = parseDeepSeekJson<DeepSeekSvgResponse>(deepseekRaw)
      const svgCandidate =
        typeof parsed?.svg === 'string' && parsed.svg.trim() ? parsed.svg : deepseekRaw

      const sanitized = sanitizeArtSvg(svgCandidate, { expectedText: text })
      if (sanitized.ok && sanitized.svg) {
        return attachQuotaCookie(
          NextResponse.json({
            mode: 'ai-svg',
            provider: 'deepseek',
            stylePreset: preset,
            styleLabel: styleSpec.label,
            svg: sanitized.svg,
            artDirectionNote:
              typeof parsed?.artDirectionNote === 'string' && parsed.artDirectionNote.trim()
                ? parsed.artDirectionNote.trim().slice(0, 160)
                : `DeepSeek Vector SVG rendered in ${styleSpec.label}.`,
            remainingToday: guard.remainingToday
          }),
          guard
        )
      }
      console.warn('DeepSeek SVG rejected by sanitizer:', sanitized.reason)
    }

    const fallbackSvg = buildFallbackArtSvg({
      text,
      preset,
      fontFamily,
      transparent
    })

    return attachQuotaCookie(
      NextResponse.json({
        mode: 'fallback-svg',
        provider: 'oldfont-svg-shader',
        stylePreset: preset,
        styleLabel: styleSpec.label,
        svg: fallbackSvg,
        artDirectionNote: `${styleSpec.label} vector shader plate rendered with 100% glyph lock.`,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch (error) {
    console.error('AI text-effect error:', error)
    return NextResponse.json({ error: 'Failed to process text effect request.' }, { status: 500 })
  }
}
