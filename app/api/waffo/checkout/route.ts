import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  type PlanTier
} from '@/lib/billing'
import { SITE_ORIGIN } from '@/lib/site'
import {
  buildWaffoOrderParams,
  extractWaffoRedirectUrl,
  getWaffoClient,
  getWaffoConfigStatus
} from '@/lib/waffo'

export async function POST(request: NextRequest) {
  if (PAYMENTS_TEMPORARILY_PAUSED) {
    return NextResponse.json(
      {
        configured: false,
        paused: true,
        provider: 'waffo',
        message: PAYMENTS_PAUSED_NOTICE.shortNotice
      },
      { status: 503 }
    )
  }

  try {
    const body = (await request.json()) as {
      planId?: Exclude<PlanTier, 'free'>
      userId?: string | null
      email?: string | null
      returnPath?: string
    }

    const planId = body.planId ?? 'pro'
    if (planId !== 'pro') {
      return NextResponse.json({ error: 'Invalid billing plan selected.' }, { status: 400 })
    }

    const waffoStatus = getWaffoConfigStatus()
    const waffo = getWaffoClient()

    if (!waffoStatus.configured || !waffo) {
      return NextResponse.json(
        {
          configured: false,
          provider: 'waffo',
          environment: waffoStatus.environment,
          missing: waffoStatus.missing,
          message: `Waffo ${waffoStatus.environment} credentials (${waffoStatus.missing.join(', ')}) are not configured yet.`
        },
        { status: 503 }
      )
    }

    const origin = request.headers.get('origin') || SITE_ORIGIN
    const safeReturnPath = body.returnPath?.startsWith('/') ? body.returnPath : '/account'

    const orderParams = buildWaffoOrderParams({
      origin,
      planId: 'pro',
      interval: 'one_time',
      userId: body.userId,
      email: body.email,
      returnPath: safeReturnPath
    })
    const response = await waffo.order().create(orderParams)

    if (!response.isSuccess()) {
      return NextResponse.json(
        {
          configured: true,
          provider: 'waffo',
          error: `Waffo order creation failed (${response.getCode()}): ${response.getMessage()}`
        },
        { status: 502 }
      )
    }

    const data = response.getData()
    const checkoutUrl = extractWaffoRedirectUrl(data?.orderAction)

    return NextResponse.json({
      configured: true,
      provider: 'waffo',
      environment: waffoStatus.environment,
      mode: 'order',
      paymentRequestId: data?.paymentRequestId || orderParams.paymentRequestId,
      acquiringOrderId: data?.acquiringOrderId || null,
      orderStatus: data?.orderStatus || null,
      url: checkoutUrl
    })
  } catch (error) {
    console.error('Waffo checkout error:', error)
    return NextResponse.json({ error: 'Unable to initiate Waffo checkout.' }, { status: 500 })
  }
}
