export const MAX_AI_JSON_BODY_BYTES = 7 * 1024 * 1024
export const MAX_AI_IMAGE_DATA_URL_CHARS = 4 * 1024 * 1024

export type JsonBodyReadResult =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; status: 400 | 413; code: 'INVALID_JSON' | 'PAYLOAD_TOO_LARGE'; error: string }

export async function readLimitedJsonBody(
  request: Request,
  maxBytes = MAX_AI_JSON_BODY_BYTES
): Promise<JsonBodyReadResult> {
  const contentLength = Number(request.headers.get('content-length') || '0')
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      error: 'Request is too large. Please use a smaller compressed photo or shorter text.'
    }
  }

  let raw: string
  try {
    raw = await request.text()
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      error: 'Could not read the request body.'
    }
  }

  const bytes = new TextEncoder().encode(raw).byteLength
  if (bytes > maxBytes) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      error: 'Request is too large. Please use a smaller compressed photo or shorter text.'
    }
  }

  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_JSON',
        error: 'Request body must be a JSON object.'
      }
    }
    return { ok: true, body: parsed as Record<string, unknown> }
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      error: 'Request body must be valid JSON.'
    }
  }
}

export type ParsedImageData = {
  mimeType: string
  base64: string
  dataUrl: string
}

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp'])

export function parseImageDataUrl(
  value: unknown,
  options?: { requiredMime?: 'image/png'; maxChars?: number }
): { ok: true; image: ParsedImageData } | { ok: false; error: string } {
  if (typeof value !== 'string' || !value.trim()) {
    return { ok: false, error: 'An image payload is required.' }
  }
  const maxChars = options?.maxChars ?? MAX_AI_IMAGE_DATA_URL_CHARS
  if (value.length > maxChars) {
    return { ok: false, error: 'Image payload is too large.' }
  }
  const trimmed = value.trim()
  let mimeType = 'image/png'
  let base64 = ''
  if (trimmed.startsWith('data:')) {
    const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(trimmed)
    if (!match) return { ok: false, error: 'Image must be a valid base64 data URL.' }
    mimeType = match[1].toLowerCase()
    base64 = match[2].replace(/\s+/g, '')
  } else {
    base64 = trimmed.replace(/\s+/g, '')
  }

  if (options?.requiredMime && mimeType !== options.requiredMime) {
    return { ok: false, error: `Image must be ${options.requiredMime}.` }
  }
  if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
    return { ok: false, error: 'Unsupported image type. Please use PNG, JPEG, or WebP.' }
  }
  if (!/^[A-Za-z0-9+/=]+$/.test(base64) || base64.length < 32) {
    return { ok: false, error: 'Image base64 data is invalid.' }
  }
  const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType
  return {
    ok: true,
    image: {
      mimeType: normalizedMime,
      base64,
      dataUrl: `data:${normalizedMime};base64,${base64}`
    }
  }
}

export function normalizeAspectRatio(value: unknown, fallback: string): string {
  const supported = new Set([
    '1:1',
    '2:3',
    '3:2',
    '3:4',
    '4:3',
    '4:5',
    '5:4',
    '9:16',
    '16:9',
    '21:9'
  ])
  if (typeof value === 'string' && supported.has(value)) return value
  return fallback
}

export function inferAspectRatioFromDimensions(width: number, height: number): string {
  if (!width || !height) return '4:3'
  const ratio = width / height
  const candidates: Array<[string, number]> = [
    ['1:1', 1],
    ['4:5', 0.8],
    ['5:4', 1.25],
    ['3:4', 0.75],
    ['4:3', 1.333],
    ['2:3', 0.667],
    ['3:2', 1.5],
    ['9:16', 0.5625],
    ['16:9', 1.778]
  ]
  let best = candidates[0]
  let bestDiff = Number.POSITIVE_INFINITY
  for (const candidate of candidates) {
    const diff = Math.abs(candidate[1] - ratio)
    if (diff < bestDiff) {
      best = candidate
      bestDiff = diff
    }
  }
  return best[0]
}
