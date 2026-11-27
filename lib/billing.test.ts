import { describe, expect, it } from 'vitest'
import { AI_CREDIT_COSTS, canUseProExports, FREE_DAILY_CREDITS, getPlanById, PRICING_PLANS } from './billing'

describe('billing tiers and entitlements', () => {
  it('exposes all 4 pricing tiers and daily free quota of 5', () => {
    expect(PRICING_PLANS.map(p => p.id)).toEqual(['free', 'starter', 'pro', 'studio'])
    expect(FREE_DAILY_CREDITS).toBe(5)
    expect(getPlanById('free').creditsPerCycle).toBe(5)
    expect(Math.max(...Object.values(AI_CREDIT_COSTS))).toBe(1)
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
