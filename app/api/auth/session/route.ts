import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { FREE_DAILY_CREDITS, type PlanTier } from '@/lib/billing'
import {
  checkSameOrigin,
  checkSignInRateLimit,
  clearAuthSessionCookie,
  createSessionCookieValue,
  getQuotaStatusForRequest,
  getSessionFromRequest,
  setAuthSessionCookie
} from '@/lib/ai-guard'
import { getSupabaseAdminClient } from '@/lib/supabase-admin'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      email: null,
      plan: 'free' as PlanTier,
      usedToday: 0,
      remainingToday: 0,
      dailyLimit: FREE_DAILY_CREDITS
    })
  }

  const quota = getQuotaStatusForRequest(request, session)
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    plan: session.plan,
    usedToday: quota.usedToday,
    remainingToday: quota.remainingToday,
    dailyLimit: quota.dailyLimit
  })
}

export async function POST(request: NextRequest) {
  if (!checkSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin requests are not allowed.' }, { status: 403 })
  }

  if (!checkSignInRateLimit(request)) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts from this IP. Please try again later.' },
      { status: 429 }
    )
  }

  try {
    const body = (await request.json()) as {
      email?: string
      supabaseAccessToken?: string
    }

    let email = (body.email || '').trim().toLowerCase().slice(0, 160)
    let plan: PlanTier = 'free'

    // If Supabase auth token is supplied, verify identity & plan from server database
    const accessToken = body.supabaseAccessToken?.trim()
    const supabaseAdmin = getSupabaseAdminClient()
    if (accessToken && supabaseAdmin) {
      const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(accessToken)
      if (authError || !authData.user?.email) {
        return NextResponse.json({ error: 'Invalid authentication session.' }, { status: 401 })
      }
      email = authData.user.email.trim().toLowerCase()
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('plan')
        .eq('id', authData.user.id)
        .maybeSingle()
      if (
        profile?.plan === 'starter' ||
        profile?.plan === 'pro' ||
        profile?.plan === 'studio'
      ) {
        plan = profile.plan
      }
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const sessionCookie = createSessionCookieValue(email, plan)
    const quota = getQuotaStatusForRequest(request, {
      email,
      plan,
      issuedAt: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600
    })

    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      email,
      plan,
      usedToday: quota.usedToday,
      remainingToday: quota.remainingToday,
      dailyLimit: quota.dailyLimit
    })

    setAuthSessionCookie(response, sessionCookie)
    return response
  } catch (error) {
    console.error('Session POST error:', error)
    return NextResponse.json({ error: 'Unable to establish sign-in session.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!checkSameOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin requests are not allowed.' }, { status: 403 })
  }

  const response = NextResponse.json({ ok: true, authenticated: false })
  clearAuthSessionCookie(response)
  return response
}
