import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { attachQuotaCookie, enforceAiGuard, getSessionFromRequest } from '@/lib/ai-guard'
import {
  normalizeAspectRatio,
  parseImageDataUrl,
  readLimitedJsonBody
} from '@/lib/ai-request'
import {
  buildMaterialLetteringRequest,
  generateGeminiImage
} from '@/lib/gemini'
import {
  isMaterialPresetId,
  MATERIAL_LETTERING_MAX_CHARS,
  MATERIAL_LETTERING_SIZES,
  type MaterialRenderSize
} from '@/lib/material-presets'

export const maxDuration = 60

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
  if (!rawText || textChars.length > MATERIAL_LETTERING_MAX_CHARS) {
    return NextResponse.json(
      {
        error: `Please enter 1–${MATERIAL_LETTERING_MAX_CHARS} characters so the glyph reference stays crisp.`,
        code: 'INVALID_TEXT'
      },
      { status: 400 }
    )
  }

  if (!isMaterialPresetId(body.presetId)) {
    return NextResponse.json(
      { error: 'Please choose one of the 6 material presets.', code: 'INVALID_PRESET' },
      { status: 400 }
    )
  }

  const referenceResult = parseImageDataUrl(body.referenceImage, {
    maxChars: 2 * 1024 * 1024
  })
  if (!referenceResult.ok) {
    return NextResponse.json(
      { error: `Glyph reference image invalid: ${referenceResult.error}`, code: 'INVALID_IMAGE' },
      { status: 400 }
    )
  }

  const requestedSize: MaterialRenderSize =
    typeof body.size === 'string' && (MATERIAL_LETTERING_SIZES as readonly string[]).includes(body.size)
      ? (body.size as MaterialRenderSize)
      : '1K'

  const session = getSessionFromRequest(request)
  if (session && requestedSize !== '1K' && session.plan !== 'pro') {
    return NextResponse.json(
      {
        error:
          '2K and 4K HD AI renders are included with the $4.99 Pro Export Pass. Free accounts get 1K watermarked preview renders.',
        code: 'PRO_REQUIRED'
      },
      { status: 403 }
    )
  }

  const creditCost = requestedSize === '4K' ? 2 : 1
  const guard = enforceAiGuard(request, 'materialLettering', creditCost)
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.error, code: guard.code, remainingToday: guard.remainingToday },
      { status: guard.status }
    )
  }

  try {
    const customDirection =
      typeof body.customDirection === 'string' ? body.customDirection.trim().slice(0, 180) : undefined
    const geminiRequest = buildMaterialLetteringRequest({
      text: rawText,
      presetId: body.presetId,
      referenceImage: {
        mimeType: referenceResult.image.mimeType,
        base64: referenceResult.image.base64
      },
      size: requestedSize,
      aspectRatio: normalizeAspectRatio(body.aspectRatio, '16:9'),
      customDirection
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
        presetId: body.presetId,
        size: requestedSize,
        mimeType: result.image.mimeType,
        dataUrl,
        remainingToday: guard.remainingToday
      }),
      guard
    )
  } catch {
    console.error('[api/ai/material-lettering] unexpected generation failure')
    return NextResponse.json(
      {
        error: 'The AI image service could not complete this render. Please try again.',
        code: 'GEMINI_ERROR'
      },
      { status: 500 }
    )
  }
}
