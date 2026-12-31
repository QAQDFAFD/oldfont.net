import crypto from 'node:crypto'
import {
  Environment,
  Waffo,
  type CreateOrderParams
} from '@waffo/waffo-node'
import { getPlanById, type BillingInterval, type PlanTier } from '@/lib/billing'

export type WaffoEnvironmentName = 'SANDBOX' | 'PRODUCTION'

export interface WaffoConfigStatus {
  configured: boolean
  environment: WaffoEnvironmentName
  missing: string[]
}

export function getWaffoEnvironment(): WaffoEnvironmentName {
  const raw = process.env.WAFFO_ENVIRONMENT?.trim().toUpperCase()
  if (raw === 'PRODUCTION') return 'PRODUCTION'
  if (raw === 'SANDBOX') return 'SANDBOX'

  const apiAddress = process.env.WAFFO_API_ADDRESS?.trim().toLowerCase() || ''
  if (apiAddress && !apiAddress.includes('sandbox') && apiAddress.includes('api.waffo.com')) {
    return 'PRODUCTION'
  }
  return 'SANDBOX'
}

export function normalizeWaffoKeyMaterial(value: string): string {
  let cleaned = value.trim()
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim()
  }
  if (cleaned.includes('\\n')) {
    cleaned = cleaned.replace(/\\n/g, '\n')
  }
  return cleaned
}

export function resolveWaffoEnvCredentials() {
  const apiKey =
    process.env.WAFFO_API_KEY?.trim() ||
    process.env.WAFFO_PAYIN_ONLY_API_KEY?.trim() ||
    ''
  const privateKey =
    process.env.WAFFO_PRIVATE_KEY?.trim() ||
    process.env.WAFFO_PAYIN_ONLY_MERCHANT_PRIVATE_KEY?.trim() ||
    ''
  const publicKey = process.env.WAFFO_PUBLIC_KEY?.trim() || ''
  const merchantId = process.env.WAFFO_MERCHANT_ID?.trim() || ''

  return { apiKey, privateKey, publicKey, merchantId }
}

export function getWaffoConfigStatus(): WaffoConfigStatus {
  const creds = resolveWaffoEnvCredentials()
  const missing: string[] = []
  if (!creds.apiKey) missing.push('WAFFO_API_KEY')
  if (!creds.merchantId) missing.push('WAFFO_MERCHANT_ID')
  if (!creds.privateKey) missing.push('WAFFO_PRIVATE_KEY')
  if (!creds.publicKey) missing.push('WAFFO_PUBLIC_KEY')

  return {
    configured: missing.length === 0,
    environment: getWaffoEnvironment(),
    missing
  }
}

export function isWaffoConfigured(): boolean {
  return getWaffoConfigStatus().configured
}

export function getWaffoClient(): Waffo | null {
  const status = getWaffoConfigStatus()
  if (!status.configured) return null
  const creds = resolveWaffoEnvCredentials()

  return new Waffo({
    apiKey: creds.apiKey,
    merchantId: creds.merchantId,
    privateKey: normalizeWaffoKeyMaterial(creds.privateKey),
    waffoPublicKey: normalizeWaffoKeyMaterial(creds.publicKey),
    environment: status.environment === 'PRODUCTION' ? Environment.PRODUCTION : Environment.SANDBOX
  })
}

export function generateWaffoRequestId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'req'
  const ts = Date.now().toString(36)
  const rand = crypto.randomBytes(4).toString('hex')
  return `${cleanPrefix}_${ts}_${rand}`.slice(0, 32)
}

export function resolveWaffoCheckoutSpec(
  planId: Exclude<PlanTier, 'free'>,
  _interval: BillingInterval = 'one_time'
): {
  mode: 'order' | 'subscription'
  amount: string
  currency: 'USD'
  description: string
  periodInterval?: '1' | '12'
} {
  void _interval
  const plan = getPlanById(planId)
  return {
    mode: 'order',
    amount: (plan.oneTimePriceUsd ?? plan.priceUsd).toFixed(2),
    currency: 'USD',
    description: `${plan.name} - One-Time Export Pass`
  }
}

function findFirstHttpUrl(node: unknown, depth = 0): string | null {
  if (depth > 5 || node == null) return null
  if (typeof node === 'string') {
    const trimmed = node.trim()
    return trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : null
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findFirstHttpUrl(item, depth + 1)
      if (found) return found
    }
    return null
  }
  if (typeof node === 'object') {
    const record = node as Record<string, unknown>
    for (const preferredKey of [
      'url',
      'actionUrl',
      'cashierUrl',
      'redirectUrl',
      'webUrl',
      'managementUrl',
      'qrCodeUrl'
    ]) {
      const found = findFirstHttpUrl(record[preferredKey], depth + 1)
      if (found) return found
    }
    for (const val of Object.values(record)) {
      const found = findFirstHttpUrl(val, depth + 1)
      if (found) return found
    }
  }
  return null
}

export function extractWaffoRedirectUrl(action?: string | null): string | null {
  if (!action) return null
  const trimmed = action.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  try {
    const parsed = JSON.parse(trimmed) as unknown
    return findFirstHttpUrl(parsed)
  } catch {
    return null
  }
}

export function buildWaffoOrderParams(input: {
  origin: string
  planId: Exclude<PlanTier, 'free'>
  interval?: BillingInterval
  userId?: string | null
  email?: string | null
  returnPath?: string
}): CreateOrderParams {
  const spec = resolveWaffoCheckoutSpec(input.planId, input.interval ?? 'one_time')
  const paymentRequestId = generateWaffoRequestId('ord')
  const safeReturnPath = input.returnPath?.startsWith('/') ? input.returnPath : '/account'
  const separator = safeReturnPath.includes('?') ? '&' : '?'
  const userId = (input.userId || `guest_${crypto.randomBytes(4).toString('hex')}`).slice(0, 64)
  const userEmail = (input.email || 'guest@oldfont.net').slice(0, 128)
  const extendInfo = JSON.stringify({
    planId: input.planId,
    interval: 'one_time',
    userId,
    userEmail
  })

  return {
    paymentRequestId,
    merchantOrderId: `of_ord_${paymentRequestId}`.slice(0, 64),
    orderCurrency: spec.currency,
    orderAmount: spec.amount,
    orderDescription: spec.description.slice(0, 128),
    orderRequestedAt: new Date().toISOString(),
    notifyUrl: `${input.origin}/api/waffo/webhook`,
    successRedirectUrl: `${input.origin}${safeReturnPath}${separator}checkout=success&provider=waffo&plan=${input.planId}&interval=one_time&requestId=${paymentRequestId}`,
    failedRedirectUrl: `${input.origin}/pricing?checkout=failed&provider=waffo`,
    cancelRedirectUrl: `${input.origin}/pricing?checkout=cancelled&provider=waffo`,
    userInfo: {
      userId,
      userEmail,
      userTerminal: 'WEB'
    },
    paymentInfo: {
      productName: 'ONE_TIME_PAYMENT',
      payMethodType: 'CREDITCARD,DEBITCARD,APPLEPAY,GOOGLEPAY',
      cashierLanguage: 'en'
    },
    goodsInfo: {
      goodsId: `oldfont_${input.planId}_one_time`,
      goodsName: spec.description,
      goodsCategory: 'DIGITAL_GOODS',
      goodsUrl: `${input.origin}/pricing`,
      goodsQuantity: 1
    },
    extendInfo
  }
}
