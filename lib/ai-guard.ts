import crypto from 'node:crypto'
import type { NextRequest, NextResponse } from 'next/server'
import {
  AI_CREDIT_COSTS,
  FREE_DAILY_CREDITS,
  normalizePlanTier,
  PAYMENTS_TEMPORARILY_PAUSED,
  PRO_EXPORT_PASS_CREDITS,
  type PlanTier
} from '@/lib/billing'

export const SESSION_COOKIE_NAME = 'oldfont_session'
export const QUOTA_COOKIE_NAME = 'oldfont_ai_quota'

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days
const QUOTA_COOKIE_TTL_SECONDS = 60 * 60 * 48 // 48 hours
const BURST_WINDOW_MS = 15_000
const BURST_MAX_REQUESTS = 2
const SIGNIN_WINDOW_MS = 3_600_000
const SIGNIN_MAX_PER_IP = 10
const GLOBAL_HOURLY_WINDOW_MS = 3_600_000
const GLOBAL_HOURLY_MAX_REQUESTS = 300

export type AiFeatureKey = keyof typeof AI_CREDIT_COSTS

export type SignedSessionPayload = {
  email: string
  plan: PlanTier
  issuedAt: number
  exp: number
}

type SignedQuotaPayload = {
  day: string
  used: number
  emailHash: string
}

type AiGuardStore = {
  dailyIpUsage: Map<string, number>
  dailyEmailUsage: Map<string, number>
  burstEvents: Map<string, number[]>
  signInEvents: Map<string, number[]>
  globalHourlyEvents: number[]
  lastPrunedDay: string
}

const globalForAiGuard = globalThis as typeof globalThis & {
  __oldfontAiGuardStore?: AiGuardStore
}

function getGuardStore(): AiGuardStore {
  if (!globalForAiGuard.__oldfontAiGuardStore) {
    globalForAiGuard.__oldfontAiGuardStore = {
      dailyIpUsage: new Map(),
      dailyEmailUsage: new Map(),
      burstEvents: new Map(),
      signInEvents: new Map(),
      globalHourlyEvents: [],
      lastPrunedDay: getUtcDayKey()
    }
  }
  const store = globalForAiGuard.__oldfontAiGuardStore
  const today = getUtcDayKey()
  if (store.lastPrunedDay !== today || store.dailyIpUsage.size > 5000) {
    for (const key of store.dailyIpUsage.keys()) {
      if (!key.startsWith(`${today}:`)) {
        store.dailyIpUsage.delete(key)
      }
    }
    for (const key of store.dailyEmailUsage.keys()) {
      if (!key.startsWith(`${today}:`)) {
        store.dailyEmailUsage.delete(key)
      }
    }
    store.lastPrunedDay = today
  }
  return store
}

export function resetAiGuardStoreForTests(): void {
  globalForAiGuard.__oldfontAiGuardStore = undefined
}

export function getUtcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function getDerivedHmacKey(): Buffer {
  const rawSecret =
    process.env.SESSION_SECRET?.trim() ||
    process.env.AI_GUARD_SECRET?.trim() ||
    process.env.DEEPSEEK_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GEMINI_KEY?.trim() ||
    process.env.WAFFO_PRIVATE_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    'oldfont-local-dev-ephemeral-secret'

  return crypto
    .createHash('sha256')
    .update(`oldfont-session-v1:${rawSecret}`)
    .digest()
}

function hashEmail(email: string): string {
  return crypto
    .createHash('sha256')
    .update(email.trim().toLowerCase())
    .digest('hex')
    .slice(0, 16)
}

function normalizePlan(plan: unknown): PlanTier {
  return normalizePlanTier(plan)
}

export function getDailyLimitForPlan(plan: PlanTier): number {
  if (plan === 'pro') return PRO_EXPORT_PASS_CREDITS
  return FREE_DAILY_CREDITS
}

function signToken(payload: unknown): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto
    .createHmac('sha256', getDerivedHmacKey())
    .update(encoded)
    .digest('base64url')
  return `${encoded}.${sig}`
}

function verifyToken<T>(token: string | undefined | null): T | null {
  if (!token || typeof token !== 'string') return null
  const dotIdx = token.indexOf('.')
  if (dotIdx <= 0) return null

  const encoded = token.slice(0, dotIdx)
  const providedSig = token.slice(dotIdx + 1)
  if (!encoded || !providedSig) return null

  const expectedSig = crypto
    .createHmac('sha256', getDerivedHmacKey())
    .update(encoded)
    .digest('base64url')

  const providedBuf = Buffer.from(providedSig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (providedBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null

  try {
    const json = Buffer.from(encoded, 'base64url').toString('utf8')
    return JSON.parse(json) as T
  } catch {
    return null
  }
}

export function createSessionCookieValue(email: string, plan: PlanTier = 'free'): string {
  const cleanEmail = email.trim().toLowerCase()
  const nowSec = Math.floor(Date.now() / 1000)
  const payload: SignedSessionPayload = {
    email: cleanEmail,
    plan: normalizePlan(plan),
    issuedAt: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS
  }
  return signToken(payload)
}

export function verifySessionCookieValue(token: string | undefined | null): SignedSessionPayload | null {
  const parsed = verifyToken<SignedSessionPayload>(token)
  if (!parsed || typeof parsed.email !== 'string' || !parsed.email.includes('@')) {
    return null
  }
  const nowSec = Math.floor(Date.now() / 1000)
  if (typeof parsed.exp !== 'number' || parsed.exp <= nowSec) {
    return null
  }
  return {
    email: parsed.email.trim().toLowerCase(),
    plan: normalizePlan(parsed.plan),
    issuedAt: typeof parsed.issuedAt === 'number' ? parsed.issuedAt : nowSec,
    exp: parsed.exp
  }
}

function parseCookieHeader(request: Request, name: string): string | undefined {
  const nextCookies = (request as NextRequest).cookies
  if (nextCookies && typeof nextCookies.get === 'function') {
    const found = nextCookies.get(name)
    if (found?.value) return found.value
  }
  const cookieHeader = request.headers.get('cookie')
  if (!cookieHeader) return undefined
  const pairs = cookieHeader.split(';')
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=')
    if (eqIdx <= 0) continue
    const key = pair.slice(0, eqIdx).trim()
    if (key === name) {
      return decodeURIComponent(pair.slice(eqIdx + 1).trim())
    }
  }
  return undefined
}

export function getSessionFromRequest(request: Request): SignedSessionPayload | null {
  const raw = parseCookieHeader(request, SESSION_COOKIE_NAME)
  return verifySessionCookieValue(raw)
}

export function getClientIp(request: Request): string {
  const candidates = [
    request.headers.get('cf-connecting-ip'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-forwarded-for')?.split(',')[0]
  ]
  for (const candidate of candidates) {
    const clean = candidate?.trim()
    if (clean) return clean
  }
  return 'unknown-ip'
}

export function checkSameOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase()
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return false
  }

  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').trim().toLowerCase()
  const origin = request.headers.get('origin')?.trim()

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase()
      if (!host) return false
      if (originHost === host) return true
      const canonicalPairs = new Set(['oldfont.net', 'www.oldfont.net'])
      if (canonicalPairs.has(originHost) && canonicalPairs.has(host)) return true
      return false
    } catch {
      return false
    }
  }

  // If Origin is omitted in production on non-localhost hosts, require sec-fetch-site
  const isLocalHost = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  if (process.env.NODE_ENV === 'production' && !isLocalHost && !secFetchSite) {
    return false
  }

  return true
}

function recordSlidingWindow(
  buckets: Map<string, number[]>,
  key: string,
  nowMs: number,
  windowMs: number,
  maxAllowed: number
): boolean {
  const existing = buckets.get(key) ?? []
  const fresh = existing.filter(ts => nowMs - ts < windowMs)
  if (fresh.length >= maxAllowed) {
    buckets.set(key, fresh)
    return false
  }
  fresh.push(nowMs)
  buckets.set(key, fresh)
  return true
}

export function checkSignInRateLimit(request: Request): boolean {
  const store = getGuardStore()
  const ip = getClientIp(request)
  return recordSlidingWindow(store.signInEvents, ip, Date.now(), SIGNIN_WINDOW_MS, SIGNIN_MAX_PER_IP)
}

export function getQuotaStatusForRequest(request: Request, session: SignedSessionPayload): {
  usedToday: number
  dailyLimit: number
  remainingToday: number
} {
  const store = getGuardStore()
  const today = getUtcDayKey()
  const ip = getClientIp(request)
  const ipUsed = store.dailyIpUsage.get(`${today}:${ip}`) ?? 0
  const emailUsed = store.dailyEmailUsage.get(`${today}:${session.email}`) ?? 0

  let cookieUsed = 0
  const quotaCookie = verifyToken<SignedQuotaPayload>(parseCookieHeader(request, QUOTA_COOKIE_NAME))
  if (quotaCookie && quotaCookie.day === today && quotaCookie.emailHash === hashEmail(session.email)) {
    cookieUsed = Math.max(0, Math.floor(quotaCookie.used || 0))
  }

  const usedToday = Math.max(ipUsed, emailUsed, cookieUsed)
  const dailyLimit = getDailyLimitForPlan(session.plan)
  return {
    usedToday,
    dailyLimit,
    remainingToday: Math.max(0, dailyLimit - usedToday)
  }
}

export type AiGuardSuccess = {
  ok: true
  email: string
  plan: PlanTier
  usedToday: number
  remainingToday: number
  dailyLimit: number
  quotaCookieValue: string
}

export type AiGuardFailure = {
  ok: false
  status: 401 | 403 | 429
  code: 'AUTH_REQUIRED' | 'FORBIDDEN_ORIGIN' | 'RATE_LIMITED' | 'QUOTA_EXCEEDED' | 'CIRCUIT_OPEN'
  error: string
  remainingToday?: number
  dailyLimit?: number
}

export function enforceAiGuard(
  request: Request,
  feature: AiFeatureKey,
  costOverridePerCreditUnit?: number
): AiGuardSuccess | AiGuardFailure {
  if (!checkSameOrigin(request)) {
    return {
      ok: false,
      status: 403,
      code: 'FORBIDDEN_ORIGIN',
      error: 'Cross-origin AI requests are not allowed.'
    }
  }

  const session = getSessionFromRequest(request)
  if (!session) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_REQUIRED',
      error: 'Please sign in with your email to use your 2 free daily AI preview renders.'
    }
  }

  const store = getGuardStore()
  const nowMs = Date.now()
  const ip = getClientIp(request)

  // Global hourly circuit breaker
  store.globalHourlyEvents = store.globalHourlyEvents.filter(ts => nowMs - ts < GLOBAL_HOURLY_WINDOW_MS)
  if (store.globalHourlyEvents.length >= GLOBAL_HOURLY_MAX_REQUESTS) {
    return {
      ok: false,
      status: 429,
      code: 'CIRCUIT_OPEN',
      error: 'AI studio is temporarily experiencing heavy traffic. Please try again in a few minutes.'
    }
  }

  // Anti-bot burst limit: max 2 requests / 15s per IP and per email
  const ipBurstOk = recordSlidingWindow(
    store.burstEvents,
    `ip:${ip}`,
    nowMs,
    BURST_WINDOW_MS,
    BURST_MAX_REQUESTS
  )
  const emailBurstOk = recordSlidingWindow(
    store.burstEvents,
    `email:${session.email}`,
    nowMs,
    BURST_WINDOW_MS,
    BURST_MAX_REQUESTS
  )
  if (!ipBurstOk || !emailBurstOk) {
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      error: 'Please wait a few seconds between AI generations.'
    }
  }

  // Three-layer daily quota check (IP + Email + Signed Quota Cookie)
  const status = getQuotaStatusForRequest(request, session)
  const cost =
    typeof costOverridePerCreditUnit === 'number' && costOverridePerCreditUnit > 0
      ? Math.ceil(costOverridePerCreditUnit)
      : AI_CREDIT_COSTS[feature]
  if (status.usedToday + cost > status.dailyLimit) {
    return {
      ok: false,
      status: 429,
      code: 'QUOTA_EXCEEDED',
      error: PAYMENTS_TEMPORARILY_PAUSED
        ? `Daily limit of ${status.dailyLimit} free AI preview renders reached. Your free daily previews reset tomorrow—the $4.99 Pro Export Pass (20 HD AI Render Credits) is launching soon.`
        : `Daily limit reached. Upgrade to the $4.99 Pro Export Pass for 20 HD AI Render Credits that never expire.`,
      remainingToday: 0,
      dailyLimit: status.dailyLimit
    }
  }

  const today = getUtcDayKey()
  const nextUsed = status.usedToday + cost
  store.dailyIpUsage.set(`${today}:${ip}`, nextUsed)
  store.dailyEmailUsage.set(`${today}:${session.email}`, nextUsed)
  store.globalHourlyEvents.push(nowMs)

  const quotaCookieValue = signToken({
    day: today,
    used: nextUsed,
    emailHash: hashEmail(session.email)
  } satisfies SignedQuotaPayload)

  return {
    ok: true,
    email: session.email,
    plan: session.plan,
    usedToday: nextUsed,
    remainingToday: Math.max(0, status.dailyLimit - nextUsed),
    dailyLimit: status.dailyLimit,
    quotaCookieValue
  }
}

export function setAuthSessionCookie(response: NextResponse, sessionValue: string): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: sessionValue,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  })
}

export function clearAuthSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  })
}

export function attachQuotaCookie(response: NextResponse, guard: AiGuardSuccess): NextResponse {
  response.cookies.set({
    name: QUOTA_COOKIE_NAME,
    value: guard.quotaCookieValue,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: QUOTA_COOKIE_TTL_SECONDS
  })
  return response
}
