import { describe, expect, it } from 'vitest'
import {
  buildWaffoOrderParams,
  buildWaffoSubscriptionParams,
  extractWaffoRedirectUrl,
  generateWaffoRequestId,
  normalizeWaffoKeyMaterial,
  resolveWaffoCheckoutSpec
} from '@/lib/waffo'

describe('Waffo billing helpers', () => {
  it('resolves starter pass as a $4.99 one-time order', () => {
    const spec = resolveWaffoCheckoutSpec('starter', 'one_time')
    expect(spec.mode).toBe('order')
    expect(spec.amount).toBe('4.99')
    expect(spec.currency).toBe('USD')
  })

  it('resolves Pro and Studio recurring plans accurately', () => {
    expect(resolveWaffoCheckoutSpec('pro', 'monthly')).toMatchObject({
      mode: 'subscription',
      amount: '9.99',
      periodInterval: '1'
    })
    expect(resolveWaffoCheckoutSpec('pro', 'yearly')).toMatchObject({
      mode: 'subscription',
      amount: '69.00',
      periodInterval: '12'
    })
    expect(resolveWaffoCheckoutSpec('studio', 'yearly')).toMatchObject({
      mode: 'subscription',
      amount: '199.00',
      periodInterval: '12'
    })
  })

  it('builds valid <=32-char request IDs, order fallback params, and redirect params', () => {
    const reqId = generateWaffoRequestId('sub')
    expect(reqId.length).toBeLessThanOrEqual(32)

    const order = buildWaffoOrderParams({
      origin: 'https://oldfont.net',
      planId: 'starter',
      email: 'designer@oldfont.net',
      returnPath: '/account'
    })
    expect(order.paymentRequestId.length).toBeLessThanOrEqual(32)
    expect(order.notifyUrl).toBe('https://oldfont.net/api/waffo/webhook')
    expect(order.orderAmount).toBe('4.99')

    const proOrder = buildWaffoOrderParams({
      origin: 'https://oldfont.net',
      planId: 'pro',
      interval: 'yearly',
      email: 'pro@oldfont.net'
    })
    expect(proOrder.orderAmount).toBe('69.00')
    expect(proOrder.orderDescription).toContain('Pro Studio (Annual)')

    const sub = buildWaffoSubscriptionParams({
      origin: 'https://oldfont.net',
      planId: 'pro',
      interval: 'yearly',
      email: 'pro@oldfont.net'
    })
    expect(sub.subscriptionRequest.length).toBeLessThanOrEqual(32)
    expect(sub.productInfo.periodInterval).toBe('12')
    expect(sub.notifyUrl).toBe('https://oldfont.net/api/waffo/webhook')
  })

  it('extracts URLs from raw strings, standard JSON, and deeply nested payloads', () => {
    expect(extractWaffoRedirectUrl('https://cashier.waffo.com/pay/123')).toBe(
      'https://cashier.waffo.com/pay/123'
    )
    expect(
      extractWaffoRedirectUrl(JSON.stringify({ url: 'https://cashier.waffo.com/sub/abc' }))
    ).toBe('https://cashier.waffo.com/sub/abc')
    expect(
      extractWaffoRedirectUrl(JSON.stringify({ data: { cashierUrl: 'https://sandbox.waffo.com/c/1' } }))
    ).toBe('https://sandbox.waffo.com/c/1')
    expect(
      extractWaffoRedirectUrl(
        JSON.stringify({
          actionType: 'REDIRECT',
          payload: { meta: { targetLink: 'https://cashier-sandbox.waffo.com/session/xyz' } }
        })
      )
    ).toBe('https://cashier-sandbox.waffo.com/session/xyz')
    expect(extractWaffoRedirectUrl('not-a-url')).toBeNull()
  })

  it('strips surrounding quotes and normalizes escaped PEM newlines cleanly', () => {
    expect(normalizeWaffoKeyMaterial('"LINE1\\nLINE2"')).toBe('LINE1\nLINE2')
    expect(normalizeWaffoKeyMaterial("'BASE64KEY'")).toBe('BASE64KEY')
    expect(normalizeWaffoKeyMaterial('  BASE64KEY  ')).toBe('BASE64KEY')
  })
})
