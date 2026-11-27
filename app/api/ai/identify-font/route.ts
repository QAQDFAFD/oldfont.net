import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard } from '@/lib/ai-guard'
import { callDeepSeekChat, parseDeepSeekJson } from '@/lib/deepseek'
import { heuristicMatchFonts, type MatchedFontResult } from '@/lib/font-matcher'

const VALID_FONT_IDS = new Set([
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
  'vt323'
])

export async function POST(request: NextRequest) {
  const guard = enforceAiGuard(request, 'identifyFont')
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const body = (await request.json()) as {
      imageBase64?: string
      hint?: string
      inkDensity?: number
    }

    const hint = (body.hint || '').trim().slice(0, 120)
    const inkDensity = typeof body.inkDensity === 'number' ? body.inkDensity : 0.5
    const imageBase64 = body.imageBase64 || ''
    const geminiKey = process.env.GEMINI_API_KEY?.trim()
    const openaiKey = process.env.OPENAI_API_KEY?.trim()

    const prompt = `Analyze the typography in this specimen. Identify the closest matching historical/vintage font style (blackletter/Old English, vintage serif, calligraphy script, typewriter, western wood-type, or retro pixel). Suggest the top 3 closest open-source fonts from this exact list of IDs: unifraktur, unifraktur-maguntia, texturina, pirata, fell, playfair-display, cinzel, rye, typewriter, eagle-lake, monsieur-la-doulaise, vt323. Return JSON with keys: summary (string), matches (array of { fontId, name, category, confidence (number 60-98), era, reason }). Hint from user: "${hint}". Measured ink stroke density (0.0 light to 1.0 dense blackletter): ${inkDensity.toFixed(2)}.`

    if (geminiKey && imageBase64.startsWith('data:image/')) {
      try {
        const [meta, b64] = imageBase64.split(',')
        const mimeType = meta.match(/data:(image\/[^;]+)/)?.[1] || 'image/png'
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: mimeType, data: b64 } }
                  ]
                }
              ],
              generationConfig: { responseMimeType: 'application/json' }
            })
          }
        )
        if (res.ok) {
          const payload = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[]
          }
          const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text
          if (rawJson) {
            const parsed = JSON.parse(rawJson) as { summary?: string; matches?: MatchedFontResult[] }
            if (parsed.matches?.length) {
              return attachQuotaCookie(
                NextResponse.json({
                  mode: 'ai',
                  provider: 'gemini-vision',
                  summary: parsed.summary || 'AI visual typography analysis complete.',
                  matches: parsed.matches.map(m => ({ ...m, hasLocalTtf: true })),
                  remainingToday: guard.remainingToday
                }),
                guard
              )
            }
          }
        }
      } catch (err) {
        console.warn('Gemini font identifier fallback:', err)
      }
    }

    if (openaiKey && imageBase64.startsWith('data:image/')) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  { type: 'image_url', image_url: { url: imageBase64 } }
                ]
              }
            ],
            max_tokens: 450
          })
        })
        if (res.ok) {
          const payload = (await res.json()) as {
            choices?: { message?: { content?: string } }[]
          }
          const raw = payload.choices?.[0]?.message?.content
          if (raw) {
            const parsed = JSON.parse(raw) as { summary?: string; matches?: MatchedFontResult[] }
            if (parsed.matches?.length) {
              return attachQuotaCookie(
                NextResponse.json({
                  mode: 'ai',
                  provider: 'openai-vision',
                  summary: parsed.summary || 'AI visual typography analysis complete.',
                  matches: parsed.matches.map(m => ({ ...m, hasLocalTtf: true })),
                  remainingToday: guard.remainingToday
                }),
                guard
              )
            }
          }
        }
      } catch (err) {
        console.warn('OpenAI font identifier fallback:', err)
      }
    }

    // DeepSeek typography historian matcher (combines canvas ink density + user style cues)
    const deepseekRaw = await callDeepSeekChat({
      systemPrompt:
        'You are a historical paleographer and typeface archivist. Return strictly valid JSON with zero markdown.',
      userPrompt: prompt,
      jsonMode: true,
      temperature: 0.4,
      maxTokens: 420
    })

    if (deepseekRaw) {
      const parsed = parseDeepSeekJson<{ summary?: string; matches?: MatchedFontResult[] }>(deepseekRaw)
      const validMatches = (parsed?.matches || []).filter(m => VALID_FONT_IDS.has(m.fontId))
      if (validMatches.length > 0) {
        return attachQuotaCookie(
          NextResponse.json({
            mode: 'ai',
            provider: 'deepseek',
            summary: parsed?.summary || 'DeepSeek historical typography analysis complete.',
            matches: validMatches.slice(0, 3).map(m => ({
              ...m,
              confidence: Math.max(60, Math.min(98, Math.round(Number(m.confidence) || 85))),
              hasLocalTtf: true
            })),
            remainingToday: guard.remainingToday
          }),
          guard
        )
      }
    }

    const matches = heuristicMatchFonts(hint, inkDensity)
    return attachQuotaCookie(
      NextResponse.json({
        mode: 'heuristic',
        provider: 'oldfont-stroke-matcher',
        summary:
          'Matched using stroke density and style heuristics against OldFont.net’s open-source commercial font library.',
        matches,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch (error) {
    console.error('Font identifier error:', error)
    return NextResponse.json({ error: 'Font identification failed.' }, { status: 500 })
  }
}
