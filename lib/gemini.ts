import { getMaterialPreset, type MaterialPresetId, type MaterialRenderSize } from '@/lib/material-presets'
import type { ParsedImageData } from '@/lib/ai-request'

export const DEFAULT_GEMINI_IMAGE_MODEL = 'gemini-nano-banana-2.1'
export const GEMINI_FALLBACK_IMAGE_MODELS = ['gemini-2.5-flash-image', 'gemini-3.1-flash-image'] as const

export function getGeminiApiKey(): string | null {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GEMINI_KEY?.trim() || null
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey())
}

export function getGeminiImageModel(): string {
  return process.env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_GEMINI_IMAGE_MODEL
}

export function getGeminiFallbackModels(): string[] {
  const primary = getGeminiImageModel()
  const explicit = process.env.GEMINI_IMAGE_FALLBACK_MODEL?.trim()
  const base = explicit ? [explicit] : [...GEMINI_FALLBACK_IMAGE_MODELS]
  return base.filter(model => model && model !== primary)
}

export type GeminiContentPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } }

export type GeminiImageGenerationRequest = {
  model: string
  contents: Array<{ role: 'user'; parts: GeminiContentPart[] }>
  config: {
    responseModalities: string[]
    imageConfig: {
      aspectRatio: string
      imageSize: string
    }
  }
}

export type MaterialLetteringRequestInput = {
  text: string
  presetId: MaterialPresetId
  referenceImage: Pick<ParsedImageData, 'mimeType' | 'base64'>
  size: MaterialRenderSize
  aspectRatio?: string
  customDirection?: string
  model?: string
}

export function buildMaterialLetteringPrompt(input: {
  text: string
  presetId: MaterialPresetId
  backgroundHex: '#000000' | '#FFFFFF'
  customDirection?: string
}): string {
  const preset = getMaterialPreset(input.presetId)
  const extra = input.customDirection?.trim()
    ? `\nOPTIONAL ART DIRECTION (must not change spelling or glyph layout): ${input.customDirection.trim()}`
    : ''
  return [
    'You are a master 3D lettering artist and physical material renderer.',
    'The attached image is the EXACT high-contrast glyph reference. Use it as the typographic master.',
    `TEXT TO RENDER: "${input.text}" (${Array.from(input.text).length} characters).`,
    'STRICT GLYPH LOCK:',
    '- Keep 100% of the letter spelling, glyph shapes, proportions, spacing, and layout from the reference image unchanged.',
    '- Do NOT add, remove, swap, mirror, or misspell any letter. Do NOT add extra words, slogans, captions, signatures, frames, or watermarks.',
    '- Only change the physical material, 3D depth, bevels, surface texture, and lighting.',
    `MATERIAL PRESET — ${preset.label}: ${preset.prompt}.`,
    `BACKGROUND: Output the lettering isolated on a completely flat, uniform pure ${input.backgroundHex} background with no gradient, no floor, no cast shadow outside the lettering, no border, and no props, so the background can be cleanly keyed out.`,
    'COMPOSITION: Centered lettering with generous clean margins, crisp studio lighting, photorealistic detail.' + extra
  ].join('\n')
}

export function buildMaterialLetteringRequest(
  input: MaterialLetteringRequestInput
): GeminiImageGenerationRequest {
  const preset = getMaterialPreset(input.presetId)
  const prompt = buildMaterialLetteringPrompt({
    text: input.text,
    presetId: input.presetId,
    backgroundHex: preset.backgroundHex,
    customDirection: input.customDirection
  })
  return {
    model: input.model?.trim() || getGeminiImageModel(),
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: input.referenceImage.mimeType,
              data: input.referenceImage.base64
            }
          }
        ]
      }
    ],
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: {
        aspectRatio: input.aspectRatio || '16:9',
        imageSize: input.size
      }
    }
  }
}

export const TATTOO_BODY_PLACEMENTS = [
  'Forearm',
  'Collarbone',
  'Wrist',
  'Neck',
  'Chest',
  'Back'
] as const

export type TattooBodyPlacement = (typeof TATTOO_BODY_PLACEMENTS)[number]

export type TattooTryOnRequestInput = {
  text: string
  placement: TattooBodyPlacement
  fontLabel?: string
  photo: Pick<ParsedImageData, 'mimeType' | 'base64'>
  glyphReference: Pick<ParsedImageData, 'mimeType' | 'base64'>
  rotationDeg?: number
  positionX?: number
  positionY?: number
  size?: '1K' | '2K' | '4K'
  aspectRatio?: string
  model?: string
}

export function buildTattooTryOnPrompt(input: {
  text: string
  placement: TattooBodyPlacement
  fontLabel?: string
  rotationDeg?: number
  positionX?: number
  positionY?: number
}): string {
  const rotation = Math.round(input.rotationDeg ?? 0)
  const posX = Math.round((input.positionX ?? 0.5) * 100)
  const posY = Math.round((input.positionY ?? 0.5) * 100)
  return [
    'You are a photorealistic tattoo artist and professional photo retoucher.',
    'Two images are attached in this order:',
    '1) TARGET PHOTO: the exact body photo to edit. Preserve the person, body shape, skin tone, lighting, clothing, background, framing, and aspect ratio.',
    '2) GLYPH REFERENCE: the exact lettering glyph strip to reproduce.',
    `TEXT TO RENDER: "${input.text}" (${Array.from(input.text).length} characters).`,
    `PLACEMENT: ${input.placement} area, positioned near ${posX}% horizontally and ${posY}% vertically inside the target photo, rotated about ${rotation} degrees to follow the body contour.`,
    input.fontLabel ? `LETTERING STYLE: ${input.fontLabel}.` : '',
    'STRICT REQUIREMENTS:',
    '- Reproduce the EXACT spelling, glyph shapes, and proportions from the glyph reference — do NOT add, omit, swap, or misspell any letter.',
    '- Render it as a real healed tattoo: black to slightly soft-gray ink that matches skin pores, fine skin texture, natural directional lighting, body curvature, and subtle healed-ink saturation. Avoid a flat digital pasted look.',
    '- Blend naturally into the skin; keep the rest of the photo untouched — do NOT change the person, face, body, pose, background, or lighting.',
    '- Output only the edited photo, same aspect ratio, no text overlays, no borders, no watermark.'
  ]
    .filter(Boolean)
    .join('\n')
}

export function buildTattooTryOnRequest(
  input: TattooTryOnRequestInput
): GeminiImageGenerationRequest {
  const prompt = buildTattooTryOnPrompt({
    text: input.text,
    placement: input.placement,
    fontLabel: input.fontLabel,
    rotationDeg: input.rotationDeg,
    positionX: input.positionX,
    positionY: input.positionY
  })
  return {
    model: input.model?.trim() || getGeminiImageModel(),
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: input.photo.mimeType,
              data: input.photo.base64
            }
          },
          {
            inlineData: {
              mimeType: input.glyphReference.mimeType,
              data: input.glyphReference.base64
            }
          }
        ]
      }
    ],
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: {
        aspectRatio: input.aspectRatio || '4:3',
        imageSize: input.size || '1K'
      }
    }
  }
}

type GeminiResponsePart = {
  text?: string
  inlineData?: { data?: string; mimeType?: string }
  inline_data?: { data?: string; mime_type?: string }
}

export type GeminiResponseLike = {
  data?: string
  candidates?: Array<{
    content?: {
      parts?: GeminiResponsePart[]
    }
  }>
}

export function extractGeminiImage(
  response: GeminiResponseLike | null | undefined
): { mimeType: string; base64: string } | null {
  const parts = response?.candidates?.[0]?.content?.parts ?? []
  for (const part of parts) {
    const inline = (part.inlineData ?? part.inline_data) as
      | { data?: string; mimeType?: string; mime_type?: string }
      | undefined
    const data = inline?.data
    if (typeof data === 'string' && data.length > 32) {
      const mimeType = inline?.mimeType ?? inline?.mime_type ?? 'image/png'
      return { mimeType, base64: data }
    }
  }
  if (typeof response?.data === 'string' && response.data.length > 32) {
    return { mimeType: 'image/png', base64: response.data }
  }
  return null
}

export type GeminiServiceError = {
  ok: false
  status: number
  code:
    | 'GEMINI_NOT_CONFIGURED'
    | 'GEMINI_AUTH_FAILED'
    | 'AI_IMAGE_BALANCE'
    | 'RATE_LIMITED'
    | 'GEMINI_MODEL_UNAVAILABLE'
    | 'GEMINI_INVALID_REQUEST'
    | 'GEMINI_NO_IMAGE'
    | 'GEMINI_ERROR'
  error: string
}

function readNumericStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null
  const record = error as Record<string, unknown>
  const candidates = [
    record.status,
    record.statusCode,
    record.code,
    (record.response as { status?: unknown } | undefined)?.status,
    (record.error as { code?: unknown; status?: unknown } | undefined)?.code,
    (record.error as { code?: unknown; status?: unknown } | undefined)?.status
  ]
  for (const candidate of candidates) {
    const numeric = typeof candidate === 'string' ? Number(candidate) : candidate
    if (typeof numeric === 'number' && Number.isFinite(numeric)) return numeric
  }
  return null
}

function readErrorMessage(error: unknown): string {
  if (!error) return ''
  if (typeof error === 'string') return error
  if (typeof error === 'object') {
    const record = error as Record<string, unknown>
    const parts: string[] = []
    if (typeof record.message === 'string') parts.push(record.message)
    const nestedError = record.error
    if (nestedError && typeof nestedError === 'object') {
      const msg = (nestedError as { message?: unknown }).message
      if (typeof msg === 'string') parts.push(msg)
    }
    const cause = record.cause
    if (cause && typeof cause === 'object') {
      const msg = (cause as { message?: unknown }).message
      if (typeof msg === 'string') parts.push(msg)
    }
    return parts.join(' ').toLowerCase()
  }
  return ''
}

export function classifyGeminiError(error: unknown): GeminiServiceError {
  const status = readNumericStatus(error)
  const message = readErrorMessage(error)

  if (
    message.includes('api key') ||
    message.includes('api_key') ||
    message.includes('unauthenticated') ||
    message.includes('permission_denied') ||
    status === 401 ||
    status === 403
  ) {
    return {
      ok: false,
      status: 503,
      code: 'GEMINI_AUTH_FAILED',
      error: 'The AI image service is temporarily unavailable. Please try again later.'
    }
  }

  if (
    status === 402 ||
    message.includes('insufficient') ||
    message.includes('balance') ||
    message.includes('payment required') ||
    message.includes('billing')
  ) {
    return {
      ok: false,
      status: 402,
      code: 'AI_IMAGE_BALANCE',
      error:
        'The AI image engine is low on generation balance right now. Please try again later — free deterministic exports still work.'
    }
  }

  if (
    status === 429 ||
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('resource_exhausted') ||
    message.includes('quota')
  ) {
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      error: 'The AI image engine is busy or rate-limited right now. Please wait a moment and try again.'
    }
  }

  if (status === 404 || message.includes('not found') || message.includes('model not')) {
    return {
      ok: false,
      status: 502,
      code: 'GEMINI_MODEL_UNAVAILABLE',
      error: 'The configured AI image model is temporarily unavailable. Please try again later.'
    }
  }

  if (status === 400 || message.includes('invalid_argument') || message.includes('invalid argument')) {
    return {
      ok: false,
      status: 400,
      code: 'GEMINI_INVALID_REQUEST',
      error: 'The AI image request could not be processed. Check your text and image, then try again.'
    }
  }

  return {
    ok: false,
    status: 502,
    code: 'GEMINI_ERROR',
    error: 'The AI image service could not complete this render. Please try again.'
  }
}

export type GeminiClientLike = {
  models: {
    generateContent(params: GeminiImageGenerationRequest): Promise<GeminiResponseLike>
  }
}

export type GenerateGeminiImageResult =
  | {
      ok: true
      image: { mimeType: string; base64: string }
      model: string
    }
  | GeminiServiceError

export async function generateGeminiImage(
  request: GeminiImageGenerationRequest,
  options?: {
    client?: GeminiClientLike
    apiKey?: string | null
    fallbackModels?: string[]
  }
): Promise<GenerateGeminiImageResult> {
  let client = options?.client
  if (!client) {
    const apiKey = options && 'apiKey' in options ? options.apiKey : getGeminiApiKey()
    if (!apiKey) {
      return {
        ok: false,
        status: 503,
        code: 'GEMINI_NOT_CONFIGURED',
        error:
          'AI image generation is not configured on this deployment yet. Free deterministic exports and previews still work.'
      }
    }
    try {
      const { GoogleGenAI } = await import('@google/genai')
      client = new GoogleGenAI({ apiKey }) as unknown as GeminiClientLike
    } catch {
      return {
        ok: false,
        status: 503,
        code: 'GEMINI_NOT_CONFIGURED',
        error:
          'AI image generation is not configured on this deployment yet. Free deterministic exports and previews still work.'
      }
    }
  }

  const fallbacks = options?.fallbackModels ?? getGeminiFallbackModels()
  const modelsToTry = Array.from(new Set([request.model, ...fallbacks].filter(Boolean)))

  for (let index = 0; index < modelsToTry.length; index += 1) {
    const model = modelsToTry[index]
    try {
      const response = await client.models.generateContent({ ...request, model })
      const image = extractGeminiImage(response)
      if (!image) {
        return {
          ok: false,
          status: 502,
          code: 'GEMINI_NO_IMAGE',
          error: 'The AI image model did not return an image. Please adjust your text or photo and try again.'
        }
      }
      return { ok: true, image, model }
    } catch (error) {
      const classified = classifyGeminiError(error)
      console.warn(`[gemini-image] model=${model} status=${classified.status} code=${classified.code}`)
      if (classified.code === 'GEMINI_MODEL_UNAVAILABLE' && index < modelsToTry.length - 1) {
        continue
      }
      return classified
    }
  }

  return {
    ok: false,
    status: 502,
    code: 'GEMINI_ERROR',
    error: 'The AI image service could not complete this render. Please try again.'
  }
}
