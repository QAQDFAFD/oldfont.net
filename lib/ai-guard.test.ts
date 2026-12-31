import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkSameOrigin,
  checkSignInRateLimit,
  createSessionCookieValue,
  enforceAiGuard,
  getSessionFromRequest,
  QUOTA_COOKIE_NAME,
  resetAiGuardStoreForTests,
  SESSION_COOKIE_NAME,
  verifySessionCookieValue
} from './ai-guard'

function makeAiRequest(options?: {
  ip?: string
  origin?: string
  host?: string
  secFetchSite?: string
  sessionCookie?: string
  quotaCookie?: string
}): Request {
  const headers = new Headers()
  headers.set('host', options?.host || 'oldfont.net')
  if (options?.origin) headers.set('origin', options.origin)
  if (options?.secFetchSite) headers.set('sec-fetch-site', options.secFetchSite)
  if (options?.ip) headers.set('x-real-ip', options.ip)

  const cookies: string[] = []
  if (options?.sessionCookie) cookies.push(`${SESSION_COOKIE_NAME}=${options.sessionCookie}`)
  if (options?.quotaCookie) cookies.push(`${QUOTA_COOKIE_NAME}=${options.quotaCookie}`)
  if (cookies.length > 0) headers.set('cookie', cookies.join('; '))

  return new Request('https://oldfont.net/api/ai/text-effect', {
    method: 'POST',
    headers
  })
}

describe('ai-guard anti-abuse & auth protection', () => {
  beforeEach(() => {
    resetAiGuardStoreForTests()
    vi.useRealTimers()
  })

  it('rejects unauthenticated requests with 401 AUTH_REQUIRED', () => {
    const req = makeAiRequest({ origin: 'https://oldfont.net', secFetchSite: 'same-origin' })
    const result = enforceAiGuard(req, 'textEffect')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(401)
      expect(result.code).toBe('AUTH_REQUIRED')
    }
  })

  it('rejects cross-origin and cross-site requests with 403 FORBIDDEN_ORIGIN', () => {
    const cookie = createSessionCookieValue('creator@example.com', 'free')
    const badOriginReq = makeAiRequest({
      origin: 'https://evil-bot.example',
      sessionCookie: cookie
    })
    expect(checkSameOrigin(badOriginReq)).toBe(false)
    const badOriginRes = enforceAiGuard(badOriginReq, 'textEffect')
    expect(badOriginRes.ok).toBe(false)
    if (!badOriginRes.ok) expect(badOriginRes.status).toBe(403)

    const crossSiteReq = makeAiRequest({
      origin: 'https://oldfont.net',
      secFetchSite: 'cross-site',
      sessionCookie: cookie
    })
    expect(checkSameOrigin(crossSiteReq)).toBe(false)
  })

  it('rejects forged or tampered session cookies', () => {
    const valid = createSessionCookieValue('user@example.com', 'free')
    expect(verifySessionCookieValue(valid)?.email).toBe('user@example.com')

    const tampered = `${valid.slice(0, -4)}AAAA`
    expect(verifySessionCookieValue(tampered)).toBeNull()

    const req = makeAiRequest({ origin: 'https://oldfont.net', sessionCookie: tampered })
    expect(getSessionFromRequest(req)).toBeNull()
  })

  it('enforces burst rate limit (2 req / 15s) and daily quota of 2 across IP, email, and cookie', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))

    const cookieA = createSessionCookieValue('artist@example.com', 'free')
    const reqArgs = {
      ip: '203.0.113.10',
      origin: 'https://oldfont.net',
      secFetchSite: 'same-origin',
      sessionCookie: cookieA
    }

    // Request 1 succeeds
    const r1 = enforceAiGuard(makeAiRequest(reqArgs), 'textEffect')
    expect(r1.ok).toBe(true)
    if (r1.ok) expect(r1.remainingToday).toBe(1)

    // Request 2 succeeds and consumes the 2/day free preview quota
    const r2 = enforceAiGuard(makeAiRequest(reqArgs), 'textEffect')
    expect(r2.ok).toBe(true)
    if (r2.ok) expect(r2.remainingToday).toBe(0)

    // 3rd request within 15s hits burst rate limit
    const rBurst = enforceAiGuard(makeAiRequest(reqArgs), 'textEffect')
    expect(rBurst.ok).toBe(false)
    if (!rBurst.ok) expect(rBurst.code).toBe('RATE_LIMITED')

    // Advance 16s: daily quota of 2 is exhausted (per IP, email, and signed cookie)
    vi.advanceTimersByTime(16_000)
    const rQuota = enforceAiGuard(makeAiRequest(reqArgs), 'textEffect')
    expect(rQuota.ok).toBe(false)
    if (!rQuota.ok) expect(rQuota.code).toBe('QUOTA_EXCEEDED')

    // Even if someone switches email from the same IP, IP quota stops them
    const cookieB = createSessionCookieValue('second@example.com', 'free')
    const rSameIp = enforceAiGuard(
      makeAiRequest({ ...reqArgs, sessionCookie: cookieB }),
      'textEffect'
    )
    expect(rSameIp.ok).toBe(false)
    if (!rSameIp.ok) expect(rSameIp.code).toBe('QUOTA_EXCEEDED')

    // Even if IP rotates, same signed quota cookie stops them
    const rDifferentIp = enforceAiGuard(
      makeAiRequest({
        ...reqArgs,
        ip: '198.51.100.99',
        sessionCookie: cookieA,
        quotaCookie: r2.ok ? r2.quotaCookieValue : undefined
      }),
      'textEffect'
    )
    expect(rDifferentIp.ok).toBe(false)
    if (!rDifferentIp.ok) expect(rDifferentIp.code).toBe('QUOTA_EXCEEDED')
  })

  it('allows Pro Export Pass accounts up to 20 HD AI renders and supports 2-credit 4K cost override', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))
    const proCookie = createSessionCookieValue('pro@example.com', 'pro')
    const r1 = enforceAiGuard(
      makeAiRequest({ ip: '203.0.113.50', origin: 'https://oldfont.net', secFetchSite: 'same-origin', sessionCookie: proCookie }),
      'materialLettering',
      2
    )
    expect(r1.ok).toBe(true)
    if (r1.ok) expect(r1.remainingToday).toBe(18)
  })

  it('caps sign-in attempts per IP at 10 per hour', () => {
    for (let i = 0; i < 10; i++) {
      expect(checkSignInRateLimit(makeAiRequest({ ip: '192.0.2.5' }))).toBe(true)
    }
    expect(checkSignInRateLimit(makeAiRequest({ ip: '192.0.2.5' }))).toBe(false)
  })
})
