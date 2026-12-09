import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getPlanById, type PlanTier } from '@/lib/billing'
import { getSupabaseAdminClient } from '@/lib/supabase-admin'
import { getWaffoClient } from '@/lib/waffo'

type ExtendedMetadata = {
  planId?: PlanTier
  userId?: string
  userEmail?: string
}

function parseExtendInfo(raw?: string): ExtendedMetadata {
  if (!raw) return {}
  try {
    return JSON.parse(raw) as ExtendedMetadata
  } catch {
    return {}
  }
}

async function grantPlanEntitlement(input: {
  meta: ExtendedMetadata
  subscriptionId?: string
  orderId?: string
  status?: string
}) {
  const supabase = getSupabaseAdminClient()
  if (!supabase) return

  const planId: PlanTier = input.meta.planId && ['starter', 'pro', 'studio'].includes(input.meta.planId)
    ? input.meta.planId
    : 'pro'
  const plan = getPlanById(planId)
  const updatePayload: Record<string, unknown> = {
    plan: planId,
    credits_balance: plan.creditsPerCycle,
    subscription_status: input.status || 'ACTIVE',
    starter_pass_expires_at:
      planId === 'starter' ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null,
    ...(input.subscriptionId ? { waffo_subscription_id: input.subscriptionId } : {}),
    ...(input.orderId ? { waffo_last_order_id: input.orderId } : {}),
    updated_at: new Date().toISOString()
  }

  if (input.meta.userId && !input.meta.userId.startsWith('guest_') && !input.meta.userId.startsWith('local-')) {
    await supabase.from('profiles').update(updatePayload).eq('id', input.meta.userId)
    return
  }

  if (input.meta.userEmail && input.meta.userEmail !== 'guest@oldfont.net') {
    await supabase.from('profiles').update(updatePayload).eq('email', input.meta.userEmail)
  }
}

async function revokeSubscriptionEntitlement(subscriptionId?: string) {
  const supabase = getSupabaseAdminClient()
  if (!supabase || !subscriptionId) return

  await supabase
    .from('profiles')
    .update({
      plan: 'free',
      subscription_status: 'CANCELLED',
      updated_at: new Date().toISOString()
    })
    .eq('waffo_subscription_id', subscriptionId)
}

export async function POST(request: NextRequest) {
  const waffo = getWaffoClient()
  if (!waffo) {
    return NextResponse.json(
      { received: false, message: 'Waffo webhook secret/keys are not configured.' },
      { status: 400 }
    )
  }

  const rawBody = await request.text()
  const signature = request.headers.get('x-signature') || request.headers.get('X-SIGNATURE') || ''

  const handler = waffo
    .webhook()
    .onPayment(async notification => {
      const res = notification.result
      if (res?.orderStatus === 'PAY_SUCCESS') {
        await grantPlanEntitlement({
          meta: parseExtendInfo(res.extendInfo),
          orderId: res.acquiringOrderId || res.paymentRequestId,
          status: res.orderStatus
        })
      }
    })
    .onSubscriptionStatus(async notification => {
      const res = notification.result
      if (!res?.subscriptionStatus) return
      if (res.subscriptionStatus === 'ACTIVE') {
        await grantPlanEntitlement({
          meta: parseExtendInfo(res.extendInfo),
          subscriptionId: res.subscriptionId || res.subscriptionRequest,
          status: res.subscriptionStatus
        })
      } else if (
        ['USER_CANCELLED', 'MERCHANT_CANCELLED', 'CHANNEL_CANCELLED', 'EXPIRED', 'CLOSE'].includes(
          res.subscriptionStatus
        )
      ) {
        await revokeSubscriptionEntitlement(res.subscriptionId || res.subscriptionRequest)
      }
    })
    .onSubscriptionPeriodChanged(async notification => {
      const res = notification.result
      if (res?.subscriptionStatus === 'ACTIVE') {
        await grantPlanEntitlement({
          meta: parseExtendInfo(res.extendInfo),
          subscriptionId: res.subscriptionId || res.subscriptionRequest,
          status: 'ACTIVE'
        })
      }
    })

  try {
    const result = await handler.handleWebhook(rawBody, signature)
    return new NextResponse(result.responseBody, {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'X-SIGNATURE': result.responseSignature
      }
    })
  } catch (error) {
    console.error('Waffo webhook verification failed:', error)
    return NextResponse.json({ error: 'Invalid Waffo webhook signature or payload.' }, { status: 400 })
  }
}
