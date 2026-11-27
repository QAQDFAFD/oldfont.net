import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { callDeepSeekChat, parseDeepSeekJson } from '@/lib/deepseek'
import type { TextEffectStylePreset } from '@/lib/studio-presets'

const STYLE_PROMPTS: Record<TextEffectStylePreset, { label: string; prompt: string }> = {
  'gold-foil': {
    label: '24K Embossed Gold Foil',
    prompt: 'luxurious 24k embossed antique gold foil lettering with subtle metallic bevels and warm studio reflections, isolated clean dark or transparent composition'
  },
  'carved-wood': {
    label: 'Carved Oak Woodblock',
    prompt: 'hand-carved aged dark oak woodblock typography with crisp chisel bevels and vintage tavern sign craftsmanship'
  },
  'gothic-chrome': {
    label: 'Gothic Liquid Chrome',
    prompt: 'heavy mirror liquid chrome metal typography with dark gothic reflections and razor-sharp specular highlights'
  },
  'aged-letterpress': {
    label: '1890s Ink Letterpress',
    prompt: 'authentic 1890s debossed black ink letterpress typography pressed deeply into warm textured cotton parchment'
  },
  'crimson-wax': {
    label: 'Royal Crimson Wax Seal',
    prompt: 'glossy deep crimson sealing wax typography with raised melted rim highlights and baroque depth'
  },
  '90s-neon': {
    label: '80s/90s Retro Neon Tube',
    prompt: 'glowing retro glass neon tube lettering in electric magenta and cyan with subtle dark brick backdrop'
  },
  'embroidered-patch': {
    label: 'Vintage Varsity Embroidery',
    prompt: 'detailed satin-stitched vintage varsity chenille and thread embroidery lettering on heavy wool felt'
  },
  'stone-engraving': {
    label: 'Roman Chiseled Marble',
    prompt: 'deeply chiseled classical Roman inscription carved into weathered travertine stone with crisp shadow depth'
  }
}

type DeepSeekPaletteResponse = {
  bg?: [string, string]
  stops?: [string, string, string]
  shadow?: string
  glow?: string
  artDirectionNote?: string
}

function isHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      text?: string
      fontLabel?: string
      stylePreset?: TextEffectStylePreset
      customPrompt?: string
      quality?: 'preview' | 'hd'
    }

    const text = (body.text || '').trim().slice(0, 60)
    if (!text) {
      return NextResponse.json({ error: 'Please enter text to render.' }, { status: 400 })
    }

    const preset = body.stylePreset && STYLE_PROMPTS[body.stylePreset]
      ? body.stylePreset
      : 'gold-foil'
    const styleSpec = STYLE_PROMPTS[preset]
    const extraDirection = body.customPrompt?.trim().slice(0, 200) || ''
    const fontLabel = body.fontLabel || 'Old English blackletter'

    // Primary AI art-direction engine via DeepSeek (keeps 100% accurate glyph geometry while tailoring palette & finish)
    const deepseekRaw = await callDeepSeekChat({
      systemPrompt:
        'You are a typographic shader & lighting art director. Return strictly valid JSON with zero markdown.',
      userPrompt: `Tune a gradient shader palette and art direction note for "${text}" rendered in ${fontLabel} using the "${styleSpec.label}" finish.${extraDirection ? ` User direction: "${extraDirection}".` : ''}
Return JSON object with:
- bg: array of 2 6-digit hex colors (background gradient)
- stops: array of 3 6-digit hex colors (highlight, midtone, shadow ink stop)
- shadow: rgba(...) string for 3D extrusion shadow
- glow: optional rgba(...) string for subtle aura glow (empty string if none)
- artDirectionNote: 1 crisp production tip (max 140 chars) tailored to this phrase and finish.`,
      jsonMode: true,
      temperature: 0.65,
      maxTokens: 240
    })

    if (deepseekRaw) {
      const parsed = parseDeepSeekJson<DeepSeekPaletteResponse>(deepseekRaw)
      if (
        parsed &&
        Array.isArray(parsed.bg) &&
        parsed.bg.length === 2 &&
        isHex(parsed.bg[0]) &&
        isHex(parsed.bg[1]) &&
        Array.isArray(parsed.stops) &&
        parsed.stops.length === 3 &&
        isHex(parsed.stops[0]) &&
        isHex(parsed.stops[1]) &&
        isHex(parsed.stops[2])
      ) {
        return NextResponse.json({
          mode: 'ai-directed',
          provider: 'deepseek',
          stylePreset: preset,
          styleLabel: styleSpec.label,
          customPalette: {
            bg: [parsed.bg[0].trim(), parsed.bg[1].trim()],
            stops: [parsed.stops[0].trim(), parsed.stops[1].trim(), parsed.stops[2].trim()],
            shadow: typeof parsed.shadow === 'string' && parsed.shadow.trim() ? parsed.shadow.trim() : 'rgba(0,0,0,0.65)',
            glow: typeof parsed.glow === 'string' && parsed.glow.trim() ? parsed.glow.trim() : undefined
          },
          artDirectionNote:
            typeof parsed.artDirectionNote === 'string' && parsed.artDirectionNote.trim()
              ? parsed.artDirectionNote.trim().slice(0, 180)
              : `${styleSpec.label} art-directed for "${text}".`
        })
      }
    }

    const openaiKey = process.env.OPENAI_API_KEY?.trim()
    if (openaiKey) {
      const fullPrompt = `Centered typographic artwork reading exactly "${text}" in ${fontLabel} lettering style, rendered as ${styleSpec.prompt}${extraDirection ? `, ${extraDirection}` : ''}. Crisp legible letterforms, zero extra words, high contrast studio lighting.`
      try {
        const res = await fetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-image-1',
            prompt: fullPrompt,
            size: '1024x1024',
            quality: body.quality === 'hd' ? 'high' : 'medium'
          })
        })
        if (res.ok) {
          const payload = (await res.json()) as {
            data?: { b64_json?: string; url?: string }[]
          }
          const first = payload.data?.[0]
          const imageUrl = first?.b64_json
            ? `data:image/png;base64,${first.b64_json}`
            : first?.url
          if (imageUrl) {
            return NextResponse.json({
              mode: 'ai',
              provider: 'openai',
              stylePreset: preset,
              styleLabel: styleSpec.label,
              imageUrl
            })
          }
        }
      } catch (err) {
        console.warn('OpenAI text-effect fallback to procedural shader:', err)
      }
    }

    return NextResponse.json({
      mode: 'procedural',
      provider: 'oldfont-glyph-shader',
      stylePreset: preset,
      styleLabel: styleSpec.label,
      promptUsed: `${styleSpec.prompt}${extraDirection ? ` (${extraDirection})` : ''}`
    })
  } catch (error) {
    console.error('AI text-effect error:', error)
    return NextResponse.json({ error: 'Failed to process text effect request.' }, { status: 500 })
  }
}
