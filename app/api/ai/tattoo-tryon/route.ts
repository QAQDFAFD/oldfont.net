import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard, getSessionFromRequest } from '@/lib/ai-guard'
import {
  inferAspectRatioFromDimensions,
  normalizeAspectRatio,
  parseImageDataUrl,
  readLimitedJsonBody
} from '@/lib/ai-request'
import {
  buildTattooTryOnRequest,
  generateGeminiImage,
  TATTOO_BODY_PLACEMENTS,
  type TattooBodyPlacement
} from '@/lib/gemini'

export const maxDuration = 60

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback
  return Math.max(min, Math.min(max, n))
}

function resolvePlacement(value: unknown): TattooBodyPlacement {
  if (typeof value === 'string') {
    const match = TATTOO_BODY_PLACEMENTS.find(
      item => item.toLowerCase() === value.trim().toLowerCase()
    )
    if (match) return match
  }
  return 'Forearm'
}

export async function POST(request: NextRequest) {
  const bodyResult = await readLimitedJsonBody(request)
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: bodyResult.error, code: bodyResult.code },
      { status: bodyResult.status }
    )
  }
  const body = bodyResult.body

  const rawText = typeof body.text === 'string' ? body.text.trim() : ''
  const textChars = Array.from(rawText)
  if (!rawText || textChars.length > 40) {
    return NextResponse.json(
      { error: 'Please enter 1–40 characters for the tattoo try-on.', code: 'INVALID_TEXT' },
      { status: 400 }
    )
  }

  const photoResult = parseImageDataUrl(body.photoDataUrl, { maxChars: 4 * 1024 * 1024 })
  if (!photoResult.ok) {
    return NextResponse.json(
      { error: `Target photo invalid: ${photoResult.error}`, code: 'INVALID_PHOTO' },
      { status: 400 }
    )
  }

  const glyphResult = parseImageDataUrl(body.glyphDataUrl, { maxChars: 2 * 1024 * 1024 })
  if (!glyphResult.ok) {
    return NextResponse.json(
      { error: `Glyph reference image invalid: ${glyphResult.error}`, code: 'INVALID_GLYPH' },
      { status: 400 }
    )
  }

  const requestedSize: '1K' | '2K' | '4K' =
    body.size === '4K' ? '4K' : body.size === '2K' ? '2K' : '1K'

  const session = getSessionFromRequest(request)
  if (session && requestedSize !== '1K' && session.plan !== 'pro') {
    return NextResponse.json(
      {
        error:
          'HD 2K/4K AI tattoo try-on renders are included with the $4.99 Pro Export Pass. Free accounts get 1K preview renders.',
        code: 'PRO_REQUIRED'
      },
      { status: 403 }
    )
  }

  const creditCost = requestedSize === '4K' ? 2 : 1
  const guard = enforceAiGuard(request, 'tattooTryOn', creditCost)
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const placement = resolvePlacement(body.placement)
    const fontLabel = typeof body.fontLabel === 'string' ? body.fontLabel.trim().slice(0, 60) : undefined
    const rotationDeg = clampNumber(body.rotationDeg, -45, 45, 0)
    const positionX = clampNumber(body.positionX, 0, 1, 0.5)
    const positionY = clampNumber(body.positionY, 0, 1, 0.5)
    const photoWidth = typeof body.photoWidth === 'number' ? body.photoWidth : 0
    const photoHeight = typeof body.photoHeight === 'number' ? body.photoHeight : 0
    const aspectRatio =
      typeof body.aspectRatio === 'string'
        ? normalizeAspectRatio(body.aspectRatio, '4:3')
        : inferAspectRatioFromDimensions(photoWidth, photoHeight)

    const geminiRequest = buildTattooTryOnRequest({
      text: rawText,
      placement,
      fontLabel,
      photo: { mimeType: photoResult.image.mimeType, base64: photoResult.image.base64 },
      glyphReference: {
        mimeType: glyphResult.image.mimeType,
        base64: glyphResult.image.base64
      },
      rotationDeg,
      positionX,
      positionY,
      size: requestedSize,
      aspectRatio
    })

    const result = await generateGeminiImage(geminiRequest)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, code: result.code, remainingToday: guard.remainingToday },
        { status: result.status }
      )
    }

    const dataUrl = `data:${result.image.mimeType};base64,${result.image.base64}`
    return attachQuotaCookie(
      NextResponse.json({
        ok: true,
        mode: 'gemini-image',
        provider: 'gemini',
        model: result.model,
        placement,
        size: requestedSize,
        mimeType: result.image.mimeType,
        dataUrl,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch {
    console.error('[api/ai/tattoo-tryon] unexpected generation failure')
    return NextResponse.json(
      {
        error: 'The AI image service could not complete this tattoo try-on. Please try again.',
        code: 'GEMINI_ERROR'
      },
      { status: 500 }
    )
  }
}
