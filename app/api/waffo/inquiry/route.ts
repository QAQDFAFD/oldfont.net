import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getWaffoClient, getWaffoConfigStatus } from '@/lib/waffo'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      paymentRequestId?: string
      acquiringOrderId?: string
      subscriptionRequest?: string
      subscriptionId?: string
    }

    const status = getWaffoConfigStatus()
    const waffo = getWaffoClient()

    if (!status.configured || !waffo) {
      return NextResponse.json(
        { configured: false, provider: 'waffo', error: 'Waffo SDK is not configured.' },
        { status: 503 }
      )
    }

    if (body.subscriptionId || body.subscriptionRequest) {
      const response = await waffo.subscription().inquiry({
        ...(body.subscriptionId ? { subscriptionId: body.subscriptionId } : {}),
        ...(body.subscriptionRequest ? { subscriptionRequest: body.subscriptionRequest } : {})
      })
      if (!response.isSuccess()) {
        return NextResponse.json(
          { provider: 'waffo', error: `${response.getCode()}: ${response.getMessage()}` },
          { status: 502 }
        )
      }
      const data = response.getData()
      return NextResponse.json({
        provider: 'waffo',
        kind: 'subscription',
        subscriptionId: data?.subscriptionId,
        subscriptionRequest: data?.subscriptionRequest,
        subscriptionStatus: data?.subscriptionStatus,
        isActive: data?.subscriptionStatus === 'ACTIVE'
      })
    }

    if (body.paymentRequestId || body.acquiringOrderId) {
      const response = await waffo.order().inquiry({
        ...(body.paymentRequestId ? { paymentRequestId: body.paymentRequestId } : {}),
        ...(body.acquiringOrderId ? { acquiringOrderId: body.acquiringOrderId } : {})
      })
      if (!response.isSuccess()) {
        return NextResponse.json(
          { provider: 'waffo', error: `${response.getCode()}: ${response.getMessage()}` },
          { status: 502 }
        )
      }
      const data = response.getData()
      return NextResponse.json({
        provider: 'waffo',
        kind: 'order',
        paymentRequestId: data?.paymentRequestId,
        acquiringOrderId: data?.acquiringOrderId,
        orderStatus: data?.orderStatus,
        isPaid: data?.orderStatus === 'PAY_SUCCESS'
      })
    }

    return NextResponse.json(
      { error: 'Provide acquiringOrderId/paymentRequestId or subscriptionId/subscriptionRequest.' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Waffo inquiry error:', error)
    return NextResponse.json({ error: 'Waffo status inquiry failed.' }, { status: 500 })
  }
}
