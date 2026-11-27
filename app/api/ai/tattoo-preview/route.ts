import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard } from '@/lib/ai-guard'
import { callDeepSeekChat, parseDeepSeekJson } from '@/lib/deepseek'

type DeepSeekTattooAdvice = {
  guidance?: string
  recommendedRotation?: number
  recommendedOpacity?: number
  needleAdvice?: string
}

export async function POST(request: NextRequest) {
  const guard = enforceAiGuard(request, 'tattooPreview')
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const body = (await request.json()) as {
      text?: string
      fontStyle?: string
      placement?: string
    }

    const text = (body.text || '').trim().slice(0, 60)
    if (!text) {
      return NextResponse.json({ error: 'Tattoo text is required.' }, { status: 400 })
    }

    const fontStyle = body.fontStyle || 'Old English blackletter'
    const placement = body.placement || 'inner forearm'

    const deepseekRaw = await callDeepSeekChat({
      systemPrompt:
        'You are a master fine-line & blackletter tattoo artist. Return strictly valid JSON with zero markdown.',
      userPrompt: `Advise placement, ink settling opacity, tilt, and needle liner sizing for the tattoo phrase "${text}" in "${fontStyle}" on the "${placement}".
Return JSON with keys:
- guidance (2 short sentences on sizing, readability over years, and contour alignment, max 190 chars)
- recommendedRotation (integer between -12 and 12 degrees)
- recommendedOpacity (number between 0.72 and 0.92 representing natural healed ink settle)
- needleAdvice (e.g. "3RL fine liner" or "5RL/7RL bold contour", max 40 chars)`,
      jsonMode: true,
      temperature: 0.6,
      maxTokens: 200
    })

    if (deepseekRaw) {
      const parsed = parseDeepSeekJson<DeepSeekTattooAdvice>(deepseekRaw)
      if (parsed?.guidance) {
        const rotation =
          typeof parsed.recommendedRotation === 'number'
            ? Math.max(-20, Math.min(20, Math.round(parsed.recommendedRotation)))
            : undefined
        const opacity =
          typeof parsed.recommendedOpacity === 'number'
            ? Math.max(0.55, Math.min(0.95, Number(parsed.recommendedOpacity.toFixed(2))))
            : undefined
        return attachQuotaCookie(
          NextResponse.json({
            mode: 'ai-directed',
            provider: 'deepseek',
            guidance: parsed.guidance.trim(),
            recommendedRotation: rotation,
            recommendedOpacity: opacity,
            needleAdvice: parsed.needleAdvice?.trim(),
            remainingToday: guard.remainingToday
          }),
          guard
        )
      }
    }

    const openaiKey = process.env.OPENAI_API_KEY?.trim()
    if (openaiKey) {
      try {
        const prompt = `Close-up realistic tattoo photography on a ${placement}, black ink lettering reading exactly "${text}" in clean ${fontStyle} tattoo script, natural skin pores, realistic slight ink settling, soft natural studio daylight, no extra text.`
        const res = await fetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-image-1',
            prompt,
            size: '1024x1024',
            quality: 'medium'
          })
        })
        if (res.ok) {
          const payload = (await res.json()) as { data?: { b64_json?: string; url?: string }[] }
          const first = payload.data?.[0]
          const imageUrl = first?.b64_json
            ? `data:image/png;base64,${first.b64_json}`
            : first?.url
          if (imageUrl) {
            return attachQuotaCookie(
              NextResponse.json({
                mode: 'ai',
                provider: 'openai',
                imageUrl,
                guidance: `AI skin mockup generated for ${placement} placement.`,
                remainingToday: guard.remainingToday
              }),
              guard
            )
          }
        }
      } catch (err) {
        console.warn('Tattoo AI generation fallback:', err)
      }
    }

    return attachQuotaCookie(
      NextResponse.json({
        mode: 'interactive-canvas',
        provider: 'oldfont-skin-compositor',
        guidance: `Live interactive ${placement} skin compositor ready — drag, rotate, and adjust ink realism directly on the preview, or export a mirror-flipped thermal stencil.`,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch (error) {
    console.error('Tattoo preview route error:', error)
    return NextResponse.json({ error: 'Tattoo preview request failed.' }, { status: 500 })
  }
}
