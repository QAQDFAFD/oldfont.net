import { describe, expect, it } from 'vitest'
import {
  buildWaffoOrderParams,
  extractWaffoRedirectUrl,
  generateWaffoRequestId,
  normalizeWaffoKeyMaterial,
  resolveWaffoCheckoutSpec
} from '@/lib/waffo'

describe('Waffo billing helpers', () => {
  it('resolves the Pro Export Pass as a $4.99 one-time order regardless of interval input', () => {
    const spec = resolveWaffoCheckoutSpec('pro', 'one_time')
    expect(spec).toMatchObject({
      mode: 'order',
      amount: '4.99',
      currency: 'USD'
    })
    expect(spec.description).toContain('Pro Export Pass')
    expect(spec.description).toMatch(/One-Time/)
    expect(resolveWaffoCheckoutSpec('pro', 'yearly').mode).toBe('order')
    expect(resolveWaffoCheckoutSpec('pro', 'yearly').amount).toBe('4.99')
  })

  it('builds valid <=32-char request IDs and $4.99 one-time order params', () => {
    const reqId = generateWaffoRequestId('ord')
    expect(reqId.length).toBeLessThanOrEqual(32)

    const order = buildWaffoOrderParams({
      origin: 'https://oldfont.net',
      planId: 'pro',
      email: 'designer@oldfont.net',
      returnPath: '/account'
    })
    expect(order.paymentRequestId.length).toBeLessThanOrEqual(32)
    expect(order.notifyUrl).toBe('https://oldfont.net/api/waffo/webhook')
    expect(order.orderAmount).toBe('4.99')
    expect(order.orderDescription).toContain('Pro Export Pass')
    expect(order.orderDescription).toContain('One-Time')
    expect(order.paymentInfo.productName).toBe('ONE_TIME_PAYMENT')
    expect(String(order.successRedirectUrl)).toContain('interval=one_time')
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
