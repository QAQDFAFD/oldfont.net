import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { extractWaffoRedirectUrl, getWaffoClient, getWaffoConfigStatus } from '@/lib/waffo'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      subscriptionId?: string
      subscriptionRequest?: string
    }

    const status = getWaffoConfigStatus()
    const waffo = getWaffoClient()

    if (!status.configured || !waffo) {
      return NextResponse.json(
        {
          configured: false,
          provider: 'waffo',
          message: 'Waffo billing portal is available once WAFFO_API_KEY and merchant keys are configured.'
        },
        { status: 503 }
      )
    }

    if (!body.subscriptionId && !body.subscriptionRequest) {
      return NextResponse.json(
        { error: 'Missing Waffo subscriptionId or subscriptionRequest.' },
        { status: 400 }
      )
    }

    const response = await waffo.subscription().manage({
      ...(body.subscriptionId ? { subscriptionId: body.subscriptionId } : {}),
      ...(body.subscriptionRequest ? { subscriptionRequest: body.subscriptionRequest } : {})
    })

    if (!response.isSuccess()) {
      return NextResponse.json(
        {
          provider: 'waffo',
          error: `Waffo portal lookup failed (${response.getCode()}): ${response.getMessage()}`
        },
        { status: 502 }
      )
    }

    const data = response.getData()
    const url = extractWaffoRedirectUrl(data?.managementUrl) || data?.managementUrl || null

    return NextResponse.json({
      provider: 'waffo',
      subscriptionId: data?.subscriptionId || body.subscriptionId || null,
      subscriptionStatus: data?.subscriptionStatus || null,
      url
    })
  } catch (error) {
    console.error('Waffo portal error:', error)
    return NextResponse.json({ error: 'Unable to open Waffo subscription portal.' }, { status: 500 })
  }
}
