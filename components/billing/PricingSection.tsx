'use client'

import { useState } from 'react'
import { Check, Crown, Sparkles, Zap } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { PRICING_PLANS, type BillingInterval, type PlanTier } from '@/lib/billing'

export default function PricingSection() {
  const { user, waffoConfigured, activateDemoPro, resetDemoToFree, startCheckout } = useUser()
  const [interval, setInterval] = useState<BillingInterval>('yearly')
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleCheckout = async (planId: Exclude<PlanTier, 'free'>) => {
    setLoadingPlan(planId)
    setMessage(null)
    const planInterval: BillingInterval = planId === 'starter' ? 'one_time' : interval
    const result = await startCheckout(planId, planInterval)
    setLoadingPlan(null)
    if (!result.ok && result.message) {
      setMessage(result.message)
    }
  }

  return (
    <div className='space-y-8'>
      <div className='flex flex-col items-center justify-center gap-3'>
        <div className='inline-flex rounded-xl border border-brass/30 bg-white p-1.5 shadow-sm dark:bg-gray-800'>
          <button
            type='button'
            onClick={() => setInterval('yearly')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              interval === 'yearly' ? 'bg-brass text-white shadow-sm' : 'text-ink dark:text-gray-300'
            }`}
          >
            Annual Billing <span className='ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[11px]'>Save 42%</span>
          </button>
          <button
            type='button'
            onClick={() => setInterval('monthly')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              interval === 'monthly' ? 'bg-brass text-white shadow-sm' : 'text-ink dark:text-gray-300'
            }`}
          >
            Monthly Billing
          </button>
        </div>
        {user.demoMode && (
          <div className='flex items-center gap-3 rounded-full border border-emerald-400/50 bg-emerald-50 px-4 py-1.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'>
            <span>Demo {user.plan.toUpperCase()} Preview Active ({user.credits} credits)</span>
            <button type='button' onClick={resetDemoToFree} className='underline'>
              Reset to Free
            </button>
          </div>
        )}
      </div>

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4'>
        {PRICING_PLANS.map(plan => {
          const isCurrent = user.plan === plan.id
          const isFeatured = plan.id === 'pro'
          const displayPrice =
            plan.id === 'free'
              ? '$0'
              : plan.id === 'starter'
                ? '$4.99'
                : interval === 'yearly'
                  ? `$${plan.yearlyMonthlyEquivalentUsd}`
                  : `$${plan.monthlyPriceUsd}`
          const priceSuffix =
            plan.id === 'free'
              ? 'forever'
              : plan.id === 'starter'
                ? 'one-time'
                : interval === 'yearly'
                  ? `/mo (billed $${plan.yearlyPriceUsd}/yr)`
                  : '/month'

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl p-6 transition ${
                isFeatured
                  ? 'border-2 border-brass bg-white shadow-xl dark:bg-gray-800'
                  : 'border border-brass/30 bg-white shadow-soft dark:bg-gray-800'
              }`}
            >
              <div>
                <div className='flex items-center justify-between gap-2'>
                  <h2 className='text-xl font-bold text-ink dark:text-gray-100'>{plan.name}</h2>
                  {plan.badge && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isFeatured ? 'bg-brass text-white' : 'bg-parchment text-brass dark:bg-gray-700'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className='mt-2 text-xs text-gray-600 dark:text-gray-300'>{plan.tagline}</p>

                <div className='mt-5 border-b border-brass/20 pb-5'>
                  <p className='text-3xl font-bold text-ink dark:text-gray-100'>{displayPrice}</p>
                  <p className='text-xs text-gray-500'>{priceSuffix}</p>
                  <p className='mt-2 inline-flex items-center gap-1 rounded-md bg-brass/10 px-2.5 py-1 text-xs font-semibold text-brass'>
                    <Sparkles className='h-3.5 w-3.5' /> {plan.creditsLabel}
                  </p>
                </div>

                <ul className='mt-5 space-y-2.5 text-sm text-gray-700 dark:text-gray-300'>
                  {plan.highlights.map(item => (
                    <li key={item} className='flex items-start gap-2'>
                      <Check className='mt-0.5 h-4 w-4 shrink-0 text-brass' />
                      <span className='text-xs leading-relaxed'>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className='mt-6'>
                {plan.id === 'free' ? (
                  <div className='w-full rounded-xl border border-brass/30 bg-parchment/50 px-4 py-2.5 text-center text-sm font-semibold text-ink dark:bg-gray-700 dark:text-gray-200'>
                    {isCurrent ? 'Active Free Plan' : 'Always Free Core Tools'}
                  </div>
                ) : (
                  <button
                    type='button'
                    disabled={loadingPlan === plan.id}
                    onClick={() => handleCheckout(plan.id as Exclude<PlanTier, 'free'>)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                      isFeatured
                        ? 'bg-brass text-white shadow-md hover:bg-brass/90'
                        : 'bg-ink text-white hover:bg-ink/90 dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    {isFeatured && <Crown className='h-4 w-4' />}
                    {loadingPlan === plan.id
                      ? 'Starting checkout...'
                      : isCurrent
                        ? `Current: ${plan.name}`
                        : plan.ctaLabel}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {message && (
        <div className='rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
          <p>{message}</p>
        </div>
      )}

      {!waffoConfigured && (
        <div className='flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-brass/50 bg-white/80 p-5 dark:bg-gray-800/80'>
          <div className='space-y-1 text-sm'>
            <p className='font-semibold text-ink dark:text-gray-100'>
              Local &amp; Staging Preview Mode
            </p>
            <p className='text-xs text-gray-600 dark:text-gray-300'>
              Waffo Sandbox / Production keys (`WAFFO_API_KEY`, `WAFFO_MERCHANT_ID`, `WAFFO_PRIVATE_KEY`, `WAFFO_PUBLIC_KEY`) are not configured yet. Activate Demo Pro or Studio mode to test 4K transparent PNGs, Vector SVGs, Tattoo Stencils, Commercial Certificates, and AI tools end-to-end.
            </p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <button
              type='button'
              onClick={() => activateDemoPro('pro')}
              className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600'
            >
              <Zap className='h-3.5 w-3.5' /> Test Pro (300 Credits)
            </button>
            <button
              type='button'
              onClick={() => activateDemoPro('studio')}
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-gray-700'
            >
              Test Studio Max (1,200 Credits)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
