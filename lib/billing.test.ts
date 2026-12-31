import { describe, expect, it } from 'vitest'
import {
  AI_CREDIT_COSTS,
  canUseProExports,
  FREE_DAILY_CREDITS,
  getPlanById,
  PAYMENTS_TEMPORARILY_PAUSED,
  PRICING_PLANS
} from './billing'

describe('billing tiers and entitlements', () => {
  it('exposes strictly two tiers: Free ($0 forever) and Pro Export Pass ($4.99 one-time)', () => {
    expect(PRICING_PLANS.map(p => p.id)).toEqual(['free', 'pro'])
    expect(PRICING_PLANS).toHaveLength(2)

    const free = getPlanById('free')
    expect(free.name).toBe('Free')
    expect(free.priceUsd).toBe(0)
    expect(free.creditsPerCycle).toBe(2)
    expect(free.highlights.join(' ')).toContain('2 free AI preview renders / day')

    const pro = getPlanById('pro')
    expect(pro.name).toBe('Pro Export Pass')
    expect(pro.priceUsd).toBe(4.99)
    expect(pro.oneTimePriceUsd).toBe(4.99)
    expect(pro.creditsPerCycle).toBe(20)
    expect(pro.tagline).toMatch(/zero recurring subscription/i)
    expect(pro.tagline).toMatch(/zero auto-renewal/i)
    expect(pro.highlights).toHaveLength(4)
    expect(pro.highlights.join(' ')).toMatch(/20 HD AI Render Credits \(never expire\)/)
    expect(pro.highlights.join(' ')).toMatch(/Outlined Vector SVG/)
    expect(pro.highlights.join(' ')).toMatch(/300DPI mirrored thermal tattoo stencil/)
    expect(pro.highlights.join(' ')).toMatch(/Old Englishish Regular/)
  })

  it('keeps billing paused and daily free quota at 2 preview renders', () => {
    expect(FREE_DAILY_CREDITS).toBe(2)
    expect(PAYMENTS_TEMPORARILY_PAUSED).toBe(true)
    expect(Math.max(...Object.values(AI_CREDIT_COSTS))).toBe(1)
    expect(AI_CREDIT_COSTS.materialLettering).toBe(1)
    expect(AI_CREDIT_COSTS.tattooTryOn).toBe(1)
  })

  it('gates Pro exports to the Pro Export Pass only', () => {
    expect(canUseProExports('free')).toBe(false)
    expect(canUseProExports('pro')).toBe(true)
  })
})
