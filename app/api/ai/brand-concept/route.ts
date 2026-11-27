import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard } from '@/lib/ai-guard'
import { callDeepSeekChat, parseDeepSeekJson } from '@/lib/deepseek'
import type { FrameMode } from '@/lib/studio-presets'

type BrandVibe = 'tavern' | 'coffee' | 'streetwear' | 'wedding' | 'western' | 'newspaper'

const ALLOWED_FONT_IDS = new Set([
  'unifraktur',
  'unifraktur-maguntia',
  'texturina',
  'pirata',
  'fell',
  'playfair-display',
  'cinzel',
  'rye',
  'typewriter',
  'eagle-lake',
  'monsieur-la-doulaise',
  'medieval'
])

const ALLOWED_FRAMES = new Set<FrameMode>([
  'none',
  'vintage-flourish',
  'gothic-border',
  'wanted-poster',
  'tattoo-ribbon',
  'stamp-circle',
  'win95-window'
])

const PRESET_CONCEPTS: Record<
  BrandVibe,
  {
    fontId: string
    subtitle: string
    year: string
    bg: string
    ink: string
    frame: FrameMode
    rationale: string
  }
> = {
  tavern: {
    fontId: 'unifraktur',
    subtitle: 'CRAFT BREW & HERITAGE TAVERN',
    year: 'EST. 1889',
    bg: '#141118',
    ink: '#c59b47',
    frame: 'gothic-border',
    rationale: 'Blackletter Fraktur paired with antique gold on deep velvet evokes heritage brewpub crests.'
  },
  coffee: {
    fontId: 'fell',
    subtitle: 'SMALL-BATCH ROASTERY',
    year: 'EST. 1924',
    bg: '#f7f4eb',
    ink: '#2f1f12',
    frame: 'stamp-circle',
    rationale: 'IM Fell DW Pica brings 18th-century warm editorial charm ideal for coffee bags and stamps.'
  },
  streetwear: {
    fontId: 'pirata',
    subtitle: 'LIMITED ARCHIVE EDITION',
    year: 'VOL. IV',
    bg: '#111827',
    ink: '#f8f4e8',
    frame: 'gothic-border',
    rationale: 'Condensed Pirata One gothic forms cut cleanly for hoodies, back prints, and vinyl heat transfers.'
  },
  wedding: {
    fontId: 'playfair-display',
    subtitle: 'TOGETHER FOREVER',
    year: 'MMXXVI',
    bg: '#f9f6ee',
    ink: '#1f2937',
    frame: 'vintage-flourish',
    rationale: 'High-contrast Playfair Display with double-flourish borders reads like letterpress stationery.'
  },
  western: {
    fontId: 'rye',
    subtitle: 'FRONTIER PROVISIONS & GOODS',
    year: 'REWARD $500',
    bg: '#ebd7b2',
    ink: '#3b2112',
    frame: 'wanted-poster',
    rationale: 'Wood-type Tuscan serifs replicate classic 1880s frontier broadsides and saloon boards.'
  },
  newspaper: {
    fontId: 'unifraktur-maguntia',
    subtitle: 'MORNING EDITION · SPECIAL DISPATCH',
    year: 'VOL. XII · NO. 4',
    bg: '#efe9d8',
    ink: '#1a1815',
    frame: 'wanted-poster',
    rationale: 'Traditional Fraktur masthead paired with aged newsprint captures authentic broadsheet authority.'
  }
}

function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())
}

export async function POST(request: NextRequest) {
  const guard = enforceAiGuard(request, 'brandConcept')
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const body = (await request.json()) as { brandName?: string; vibe?: BrandVibe }
    const brandName = (body.brandName || '').trim().slice(0, 50)
    if (!brandName) {
      return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 })
    }

    const vibe: BrandVibe = body.vibe && PRESET_CONCEPTS[body.vibe] ? body.vibe : 'coffee'
    const fallback = PRESET_CONCEPTS[vibe]

    const rawAi = await callDeepSeekChat({
      systemPrompt:
        'You are a vintage brand identity director. Return strictly valid JSON with no markdown.',
      userPrompt: `Design a heritage typographic badge concept for "${brandName}" in a "${vibe}" vibe.
Choose fontId strictly from: unifraktur, unifraktur-maguntia, texturina, pirata, fell, playfair-display, cinzel, rye, typewriter, eagle-lake, monsieur-la-doulaise, medieval.
Choose frame strictly from: none, vintage-flourish, gothic-border, wanted-poster, tattoo-ribbon, stamp-circle, win95-window.
Return JSON object with exact keys:
- fontId (string from list above)
- subtitle (uppercase tagline tailored to "${brandName}", max 36 chars)
- year (short heritage stamp e.g. "EST. 1894", "VOL. IV", max 18 chars)
- bg (6-digit hex color with strong contrast against ink)
- ink (6-digit hex color)
- frame (string from list above)
- rationale (1 concise sentence explaining why the pairing works for "${brandName}")`,
      jsonMode: true,
      temperature: 0.75,
      maxTokens: 260
    })

    if (rawAi) {
      const parsed = parseDeepSeekJson<Partial<typeof fallback>>(rawAi)
      if (parsed) {
        return attachQuotaCookie(
          NextResponse.json({
            mode: 'ai',
            provider: 'deepseek',
            brandName,
            vibe,
            fontId:
              parsed.fontId && ALLOWED_FONT_IDS.has(parsed.fontId) ? parsed.fontId : fallback.fontId,
            subtitle:
              typeof parsed.subtitle === 'string' && parsed.subtitle.trim()
                ? parsed.subtitle.trim().slice(0, 42).toUpperCase()
                : fallback.subtitle,
            year:
              typeof parsed.year === 'string' && parsed.year.trim()
                ? parsed.year.trim().slice(0, 22).toUpperCase()
                : fallback.year,
            bg: isValidHexColor(parsed.bg) ? parsed.bg.trim() : fallback.bg,
            ink: isValidHexColor(parsed.ink) ? parsed.ink.trim() : fallback.ink,
            frame:
              parsed.frame && ALLOWED_FRAMES.has(parsed.frame) ? parsed.frame : fallback.frame,
            rationale:
              typeof parsed.rationale === 'string' && parsed.rationale.trim()
                ? parsed.rationale.trim().slice(0, 220)
                : fallback.rationale,
            remainingToday: guard.remainingToday
          }),
          guard
        )
      }
    }

    return attachQuotaCookie(
      NextResponse.json({
        mode: 'curated',
        provider: 'oldfont-brand-engine',
        brandName,
        vibe,
        ...fallback,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch (error) {
    console.error('Brand concept error:', error)
    return NextResponse.json({ error: 'Failed to build brand concept.' }, { status: 500 })
  }
}
