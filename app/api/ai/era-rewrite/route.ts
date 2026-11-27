import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { callDeepSeekChat } from '@/lib/deepseek'
import { ERA_REWRITE_OPTIONS, rewriteForEraFallback, type EraStyleId } from '@/lib/era-rewriter'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { text?: string; era?: EraStyleId }
    const text = (body.text || '').trim().slice(0, 300)
    if (!text) {
      return NextResponse.json({ error: 'Please enter text to rewrite.' }, { status: 400 })
    }

    const era: EraStyleId = ERA_REWRITE_OPTIONS.some(e => e.id === body.era)
      ? (body.era as EraStyleId)
      : 'shakespearean'

    const eraMeta = ERA_REWRITE_OPTIONS.find(e => e.id === era)!

    const instruction = `Rewrite the following short text into authentic ${eraMeta.label} style (${eraMeta.subtitle}). Keep it concise (under 25 words), punchy, and ready for a poster, invitation, or tattoo. Return ONLY the rewritten text without surrounding quotes or explanations.\n\nInput: ${text}`

    const deepseekOutput = await callDeepSeekChat({
      systemPrompt:
        'You are an expert historical lexicographer and display typography copywriter. Output only the rewritten line with zero commentary.',
      userPrompt: instruction,
      temperature: 0.7,
      maxTokens: 120
    })

    if (deepseekOutput) {
      return NextResponse.json({
        mode: 'ai',
        provider: 'deepseek',
        era,
        recommendedFontId: eraMeta.recommendedFontId,
        rewritten: deepseekOutput.replace(/^["“]|["”]$/g, '').trim()
      })
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim()
    const openaiKey = process.env.OPENAI_API_KEY?.trim()

    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: instruction }] }]
            })
          }
        )
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[]
          }
          const rewritten = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
          if (rewritten) {
            return NextResponse.json({
              mode: 'ai',
              provider: 'gemini',
              era,
              recommendedFontId: eraMeta.recommendedFontId,
              rewritten
            })
          }
        }
      } catch (err) {
        console.warn('Gemini era rewrite fallback:', err)
      }
    }

    if (openaiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: instruction }],
            max_tokens: 120
          })
        })
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[]
          }
          const rewritten = data.choices?.[0]?.message?.content?.trim()
          if (rewritten) {
            return NextResponse.json({
              mode: 'ai',
              provider: 'openai',
              era,
              recommendedFontId: eraMeta.recommendedFontId,
              rewritten
            })
          }
        }
      } catch (err) {
        console.warn('OpenAI era rewrite fallback:', err)
      }
    }

    return NextResponse.json({
      mode: 'curated',
      provider: 'oldfont-era-engine',
      era,
      recommendedFontId: eraMeta.recommendedFontId,
      rewritten: rewriteForEraFallback(text, era)
    })
  } catch (error) {
    console.error('Era rewrite error:', error)
    return NextResponse.json({ error: 'Era rewrite failed.' }, { status: 500 })
  }
}
