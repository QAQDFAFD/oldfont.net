import { describe, expect, it } from 'vitest'
import { canUseProExports, getPlanById, PRICING_PLANS } from './billing'

describe('billing tiers and entitlements', () => {
  it('exposes all 4 pricing tiers and evaluates Pro export entitlements accurately', () => {
    expect(PRICING_PLANS.map(p => p.id)).toEqual(['free', 'starter', 'pro', 'studio'])
    expect(getPlanById('pro').monthlyPriceUsd).toBe(9.99)
    expect(canUseProExports('free')).toBe(false)
    expect(canUseProExports('pro')).toBe(true)
    expect(canUseProExports('studio')).toBe(true)
    const future = new Date(Date.now() + 86400_000).toISOString()
    const past = new Date(Date.now() - 86400_000).toISOString()
    expect(canUseProExports('starter', future)).toBe(true)
    expect(canUseProExports('starter', past)).toBe(false)
  })
})
