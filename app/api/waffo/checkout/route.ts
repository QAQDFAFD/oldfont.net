import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  type BillingInterval,
  type PlanTier
} from '@/lib/billing'
import { SITE_ORIGIN } from '@/lib/site'
import {
  buildWaffoOrderParams,
  buildWaffoSubscriptionParams,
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
      interval?: BillingInterval
      userId?: string | null
      email?: string | null
      returnPath?: string
    }

    const planId = body.planId ?? 'pro'
    const interval = body.interval ?? 'yearly'

    if (!['starter', 'pro', 'studio'].includes(planId)) {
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
          message: `Waffo ${waffoStatus.environment} credentials (${waffoStatus.missing.join(', ')}) are not configured yet. Use Demo Pro Preview below or add your Waffo keys from dashboard-sandbox.waffo.com to enable live payments.`
        },
        { status: 503 }
      )
    }

    const origin = request.headers.get('origin') || SITE_ORIGIN
    const safeReturnPath = body.returnPath?.startsWith('/') ? body.returnPath : '/account'

    if (planId === 'starter' || interval === 'one_time') {
      const orderParams = buildWaffoOrderParams({
        origin,
        planId,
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
    }

    const subscriptionInterval = interval === 'monthly' ? 'monthly' : 'yearly'
    const subParams = buildWaffoSubscriptionParams({
      origin,
      planId,
      interval: subscriptionInterval,
      userId: body.userId,
      email: body.email,
      returnPath: safeReturnPath
    })

    let fallbackReason: string | null = null
    try {
      const response = await waffo.subscription().create(subParams)
      if (response.isSuccess()) {
        const data = response.getData()
        const checkoutUrl = extractWaffoRedirectUrl(data?.subscriptionAction)
        return NextResponse.json({
          configured: true,
          provider: 'waffo',
          environment: waffoStatus.environment,
          mode: 'subscription',
          subscriptionRequest: data?.subscriptionRequest || subParams.subscriptionRequest,
          subscriptionId: data?.subscriptionId || null,
          subscriptionStatus: data?.subscriptionStatus || null,
          url: checkoutUrl
        })
      }
      fallbackReason = `Waffo subscription (${response.getCode()}): ${response.getMessage() || 'unavailable'}`
      console.warn('Waffo subscription unavailable, falling back to one-time order:', fallbackReason)
    } catch (subErr) {
      fallbackReason = subErr instanceof Error ? subErr.message : 'Subscription create failed'
      console.warn('Waffo subscription threw error, falling back to one-time order:', fallbackReason)
    }

    const fallbackOrderParams = buildWaffoOrderParams({
      origin,
      planId,
      interval: subscriptionInterval,
      userId: body.userId,
      email: body.email,
      returnPath: safeReturnPath
    })
    const orderResponse = await waffo.order().create(fallbackOrderParams)

    if (!orderResponse.isSuccess()) {
      return NextResponse.json(
        {
          configured: true,
          provider: 'waffo',
          error: `Waffo checkout failed (${orderResponse.getCode()}): ${orderResponse.getMessage()}`,
          fallbackReason
        },
        { status: 502 }
      )
    }

    const orderData = orderResponse.getData()
    const checkoutUrl = extractWaffoRedirectUrl(orderData?.orderAction)

    return NextResponse.json({
      configured: true,
      provider: 'waffo',
      environment: waffoStatus.environment,
      mode: 'order_fallback',
      fallbackReason,
      paymentRequestId: orderData?.paymentRequestId || fallbackOrderParams.paymentRequestId,
      acquiringOrderId: orderData?.acquiringOrderId || null,
      orderStatus: orderData?.orderStatus || null,
      url: checkoutUrl
    })
  } catch (error) {
    console.error('Waffo checkout error:', error)
    return NextResponse.json({ error: 'Unable to initiate Waffo checkout.' }, { status: 500 })
  }
}
