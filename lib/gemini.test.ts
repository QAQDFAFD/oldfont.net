import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_GEMINI_IMAGE_MODEL,
  buildMaterialLetteringRequest,
  buildTattooTryOnRequest,
  classifyGeminiError,
  extractGeminiImage,
  generateGeminiImage,
  getGeminiApiKey,
  getGeminiFallbackModels,
  getGeminiImageModel,
  type GeminiClientLike
} from '@/lib/gemini'

const referenceImage = { mimeType: 'image/png', base64: 'iVBORw0KGgoAAAANSUhEUgAA'.padEnd(120, 'A') }
const photoImage = { mimeType: 'image/jpeg', base64: '/9j/4AAQSkZJRgABAQ'.padEnd(120, 'B') }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('Gemini image request construction', () => {
  it('defaults to gemini-nano-banana-2.1 and configurable fallbacks', () => {
    vi.stubEnv('GEMINI_IMAGE_MODEL', '')
    expect(DEFAULT_GEMINI_IMAGE_MODEL).toBe('gemini-nano-banana-2.1')
    expect(getGeminiImageModel()).toBe('gemini-nano-banana-2.1')
    vi.stubEnv('GEMINI_IMAGE_MODEL', 'gemini-3.1-flash-image')
    expect(getGeminiImageModel()).toBe('gemini-3.1-flash-image')
    expect(getGeminiFallbackModels()).toContain('gemini-2.5-flash-image')
  })

  it('reads GEMINI_API_KEY first, then GEMINI_KEY, and never hardcodes a key', () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.stubEnv('GEMINI_KEY', '')
    expect(getGeminiApiKey()).toBeNull()
    vi.stubEnv('GEMINI_KEY', 'secondary-key')
    expect(getGeminiApiKey()).toBe('secondary-key')
    vi.stubEnv('GEMINI_API_KEY', 'primary-key')
    expect(getGeminiApiKey()).toBe('primary-key')
  })

  it('builds glyph-locked material lettering request with reference image and IMAGE modality', () => {
    const request = buildMaterialLetteringRequest({
      text: 'OldFont',
      presetId: 'antique-gold-foil',
      referenceImage,
      size: '2K',
      aspectRatio: '16:9',
      model: 'gemini-nano-banana-2.1'
    })
    expect(request.model).toBe('gemini-nano-banana-2.1')
    expect(request.config.responseModalities).toEqual(['IMAGE'])
    expect(request.config.imageConfig).toEqual({ aspectRatio: '16:9', imageSize: '2K' })
    expect(request.contents).toHaveLength(1)
    const parts = request.contents[0].parts
    expect(parts).toHaveLength(2)
    const textPart = parts[0] as { text: string }
    expect(textPart.text).toContain('"OldFont"')
    expect(textPart.text).toContain('Antique Gold Foil 3D')
    expect(textPart.text).toContain('pure #000000 background')
    expect(textPart.text).toMatch(/spelling, glyph shapes/i)
    expect(parts[1]).toEqual({
      inlineData: { mimeType: 'image/png', data: referenceImage.base64 }
    })

    const whitePrintRequest = buildMaterialLetteringRequest({
      text: 'Worn Tee',
      presetId: 'distressed-vintage-print',
      referenceImage,
      size: '1K'
    })
    expect((whitePrintRequest.contents[0].parts[0] as { text: string }).text).toContain(
      'pure #FFFFFF background'
    )
    expect(whitePrintRequest.config.imageConfig.imageSize).toBe('1K')
  })

  it('builds tattoo try-on request with target photo + glyph reference images', () => {
    const request = buildTattooTryOnRequest({
      text: 'Loyalty',
      placement: 'Forearm',
      fontLabel: 'Old English (UnifrakturCook)',
      photo: photoImage,
      glyphReference: referenceImage,
      rotationDeg: -6,
      positionX: 0.5,
      positionY: 0.42,
      size: '2K',
      aspectRatio: '3:4',
      model: 'gemini-nano-banana-2.1'
    })
    expect(request.config.responseModalities).toEqual(['IMAGE'])
    expect(request.config.imageConfig).toEqual({ aspectRatio: '3:4', imageSize: '2K' })
    const parts = request.contents[0].parts
    expect(parts).toHaveLength(3)
    const prompt = (parts[0] as { text: string }).text
    expect(prompt).toContain('"Loyalty"')
    expect(prompt).toContain('Forearm')
    expect(prompt).toContain('-6 degrees')
    expect(prompt).toMatch(/Do NOT change/i)
    expect(parts[1]).toEqual({ inlineData: { mimeType: 'image/jpeg', data: photoImage.base64 } })
    expect(parts[2]).toEqual({ inlineData: { mimeType: 'image/png', data: referenceImage.base64 } })
  })
})

describe('Gemini response extraction & graceful degradation', () => {
  it('extracts inline image data from candidates or response.data', () => {
    expect(
      extractGeminiImage({
        candidates: [
          {
            content: {
              parts: [
                { text: 'here you go' },
                { inlineData: { mimeType: 'image/png', data: 'A'.repeat(64) } }
              ]
            }
          }
        ]
      })
    ).toEqual({ mimeType: 'image/png', base64: 'A'.repeat(64) })
    expect(extractGeminiImage({ data: 'B'.repeat(64) })).toEqual({
      mimeType: 'image/png',
      base64: 'B'.repeat(64)
    })
    expect(extractGeminiImage({ candidates: [{ content: { parts: [{ text: 'no image' }] } }] })).toBeNull()
  })

  it('classifies 402 insufficient balance with friendly message and no raw upstream details', () => {
    const error = classifyGeminiError({
      status: 402,
      message: 'Insufficient balance for project secret-key-123'
    })
    expect(error.ok).toBe(false)
    expect(error.status).toBe(402)
    expect(error.code).toBe('AI_IMAGE_BALANCE')
    expect(error.error).toMatch(/low on generation balance/i)
    expect(error.error).not.toContain('secret-key-123')
  })

  it('classifies 429 rate limit and auth failures without leaking keys', () => {
    const limited = classifyGeminiError({ status: 429, message: 'Too many requests' })
    expect(limited).toMatchObject({ ok: false, status: 429, code: 'RATE_LIMITED' })
    const auth = classifyGeminiError({
      status: 403,
      message: 'API key AIza-super-secret-leak is invalid'
    })
    expect(auth).toMatchObject({ ok: false, status: 503, code: 'GEMINI_AUTH_FAILED' })
    expect(JSON.stringify(auth)).not.toContain('AIza-super-secret-leak')
  })

  it('degrades gracefully when no key is configured', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.stubEnv('GEMINI_KEY', '')
    const request = buildMaterialLetteringRequest({
      text: 'Test',
      presetId: 'liquid-chrome',
      referenceImage,
      size: '1K'
    })
    const result = await generateGeminiImage(request)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(503)
      expect(result.code).toBe('GEMINI_NOT_CONFIGURED')
      expect(result.error).toMatch(/not configured/i)
    }
  })

  it('runs mocked generation successfully and classifies upstream 402/429 failures', async () => {
    const request = buildMaterialLetteringRequest({
      text: 'Mock',
      presetId: 'gothic-engraved-silver',
      referenceImage,
      size: '1K',
      model: 'gemini-nano-banana-2.1'
    })

    const successClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockResolvedValue({
          candidates: [
            {
              content: {
                parts: [{ inlineData: { mimeType: 'image/png', data: 'C'.repeat(64) } }]
              }
            }
          ]
        })
      }
    }
    const success = await generateGeminiImage(request, {
      client: successClient,
      fallbackModels: []
    })
    expect(success).toEqual({
      ok: true,
      model: 'gemini-nano-banana-2.1',
      image: { mimeType: 'image/png', base64: 'C'.repeat(64) }
    })

    const balanceClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockRejectedValue({ status: 402, message: 'Insufficient balance' })
      }
    }
    const balance = await generateGeminiImage(request, { client: balanceClient, fallbackModels: [] })
    expect(balance.ok).toBe(false)
    if (!balance.ok) {
      expect(balance.status).toBe(402)
      expect(balance.code).toBe('AI_IMAGE_BALANCE')
    }

    const rateClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockRejectedValue({ status: 429, message: 'Rate limit exceeded' })
      }
    }
    const rate = await generateGeminiImage(request, { client: rateClient, fallbackModels: [] })
    expect(rate.ok).toBe(false)
    if (!rate.ok) {
      expect(rate.status).toBe(429)
      expect(rate.code).toBe('RATE_LIMITED')
    }
  })

  it('retries the configured fallback model only when the primary model is not found', async () => {
    const request = buildMaterialLetteringRequest({
      text: 'Fallback',
      presetId: 'liquid-chrome',
      referenceImage,
      size: '1K',
      model: 'gemini-nano-banana-2.1'
    })
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce({ status: 404, message: 'model not found' })
      .mockResolvedValueOnce({
        candidates: [
          { content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'D'.repeat(64) } }] } }
        ]
      })
    const client: GeminiClientLike = { models: { generateContent } }
    const result = await generateGeminiImage(request, {
      client,
      fallbackModels: ['gemini-2.5-flash-image']
    })
    expect(generateContent).toHaveBeenCalledTimes(2)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.model).toBe('gemini-2.5-flash-image')
  })
})
