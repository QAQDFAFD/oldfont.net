'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Crown, Sparkles, X, Zap } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { PAYWALL_COPY, PRICING_PLANS, type BillingInterval, type PlanTier } from '@/lib/billing'

export default function UpgradeModal() {
  const {
    paywallTrigger,
    closePaywall,
    waffoConfigured,
    activateDemoPro,
    startCheckout
  } = useUser()
  const [interval, setInterval] = useState<BillingInterval>('yearly')
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  if (!paywallTrigger) return null

  const copy = PAYWALL_COPY[paywallTrigger] ?? PAYWALL_COPY.general
  const starter = PRICING_PLANS.find(p => p.id === 'starter')!
  const pro = PRICING_PLANS.find(p => p.id === 'pro')!
  const studio = PRICING_PLANS.find(p => p.id === 'studio')!

  const handleSelectPlan = async (planId: Exclude<PlanTier, 'free'>, planInterval: BillingInterval) => {
    setLoadingPlan(planId)
    setStatusMessage(null)
    const result = await startCheckout(planId, planInterval)
    setLoadingPlan(null)
    if (!result.ok && result.message) {
      setStatusMessage(result.message)
    }
  }

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby='upgrade-modal-title'
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'
    >
      <div className='relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-brass/40 bg-parchment p-6 text-ink shadow-2xl dark:bg-gray-900 dark:text-gray-100 sm:p-8'>
        <button
          type='button'
          onClick={closePaywall}
          aria-label='Close upgrade dialog'
          className='absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-black/5 hover:text-ink dark:hover:bg-white/10'
        >
          <X className='h-5 w-5' />
        </button>

        <div className='max-w-2xl space-y-2'>
          <span className='inline-flex items-center gap-1.5 rounded-full bg-brass/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brass'>
            <Crown className='h-3.5 w-3.5' /> OldFont Studio Pro
          </span>
          <h2 id='upgrade-modal-title' className='font-display text-2xl font-bold sm:text-3xl'>
            {copy.title}
          </h2>
          <p className='text-sm text-gray-700 dark:text-gray-300 sm:text-base'>{copy.subtitle}</p>
        </div>

        <ul className='mt-4 grid gap-2 sm:grid-cols-3'>
          {copy.benefits.map(benefit => (
            <li
              key={benefit}
              className='flex items-start gap-2 rounded-lg border border-brass/25 bg-white/80 p-3 text-xs font-medium dark:bg-gray-800/80'
            >
              <Check className='mt-0.5 h-4 w-4 shrink-0 text-brass' />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
          <div className='inline-flex rounded-lg border border-brass/30 bg-white p-1 dark:bg-gray-800'>
            <button
              type='button'
              onClick={() => setInterval('yearly')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                interval === 'yearly' ? 'bg-brass text-white' : 'text-ink dark:text-gray-300'
              }`}
            >
              Yearly (Save 42%)
            </button>
            <button
              type='button'
              onClick={() => setInterval('monthly')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                interval === 'monthly' ? 'bg-brass text-white' : 'text-ink dark:text-gray-300'
              }`}
            >
              Monthly
            </button>
          </div>
          <Link
            href='/pricing'
            onClick={closePaywall}
            className='text-xs font-semibold text-brass underline underline-offset-4'
          >
            Compare all plans &amp; commercial terms →
          </Link>
        </div>

        <div className='mt-5 grid gap-4 md:grid-cols-3'>
          {/* Starter Pass */}
          <div className='flex flex-col justify-between rounded-xl border border-brass/30 bg-white p-5 dark:bg-gray-800'>
            <div>
              <div className='flex items-center justify-between'>
                <h3 className='font-semibold'>{starter.name}</h3>
                <span className='rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800'>
                  {starter.badge}
                </span>
              </div>
              <p className='mt-2 text-3xl font-bold'>
                $4.99 <span className='text-xs font-normal text-gray-500'>one-time</span>
              </p>
              <p className='mt-1 text-xs text-gray-600 dark:text-gray-300'>{starter.tagline}</p>
              <ul className='mt-4 space-y-2 text-xs'>
                {starter.highlights.slice(0, 4).map(item => (
                  <li key={item} className='flex items-start gap-1.5'>
                    <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type='button'
              disabled={loadingPlan === 'starter'}
              onClick={() => handleSelectPlan('starter', 'one_time')}
              className='mt-5 w-full rounded-lg border border-brass px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brass/10 disabled:opacity-50 dark:text-gray-100'
            >
              {loadingPlan === 'starter' ? 'Connecting...' : starter.ctaLabel}
            </button>
          </div>

          {/* Pro Studio */}
          <div className='flex flex-col justify-between rounded-xl border-2 border-brass bg-white p-5 shadow-lg dark:bg-gray-800'>
            <div>
              <div className='flex items-center justify-between'>
                <h3 className='font-semibold'>{pro.name}</h3>
                <span className='rounded-full bg-brass px-2 py-0.5 text-[10px] font-semibold text-white'>
                  {pro.badge}
                </span>
              </div>
              <p className='mt-2 text-3xl font-bold'>
                ${interval === 'yearly' ? pro.yearlyMonthlyEquivalentUsd : pro.monthlyPriceUsd}
                <span className='text-xs font-normal text-gray-500'>
                  /mo {interval === 'yearly' ? `($${pro.yearlyPriceUsd}/yr)` : ''}
                </span>
              </p>
              <p className='mt-1 text-xs text-gray-600 dark:text-gray-300'>{pro.tagline}</p>
              <ul className='mt-4 space-y-2 text-xs'>
                {pro.highlights.map(item => (
                  <li key={item} className='flex items-start gap-1.5'>
                    <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type='button'
              disabled={loadingPlan === 'pro'}
              onClick={() => handleSelectPlan('pro', interval)}
              className='mt-5 w-full rounded-lg bg-brass px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-brass/90 disabled:opacity-50'
            >
              {loadingPlan === 'pro' ? 'Connecting...' : pro.ctaLabel}
            </button>
          </div>

          {/* Studio POD Max */}
          <div className='flex flex-col justify-between rounded-xl border border-brass/30 bg-white p-5 dark:bg-gray-800'>
            <div>
              <div className='flex items-center justify-between'>
                <h3 className='font-semibold'>{studio.name}</h3>
                <span className='rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-gray-700'>
                  POD &amp; Teams
                </span>
              </div>
              <p className='mt-2 text-3xl font-bold'>
                ${interval === 'yearly' ? studio.yearlyMonthlyEquivalentUsd : studio.monthlyPriceUsd}
                <span className='text-xs font-normal text-gray-500'>
                  /mo {interval === 'yearly' ? `($${studio.yearlyPriceUsd}/yr)` : ''}
                </span>
              </p>
              <p className='mt-1 text-xs text-gray-600 dark:text-gray-300'>{studio.tagline}</p>
              <ul className='mt-4 space-y-2 text-xs'>
                {studio.highlights.slice(0, 4).map(item => (
                  <li key={item} className='flex items-start gap-1.5'>
                    <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type='button'
              disabled={loadingPlan === 'studio'}
              onClick={() => handleSelectPlan('studio', interval)}
              className='mt-5 w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:opacity-50 dark:bg-gray-700'
            >
              {loadingPlan === 'studio' ? 'Connecting...' : studio.ctaLabel}
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className='mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
            {statusMessage}
          </div>
        )}

        {!waffoConfigured && (
          <div className='mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-brass/50 bg-white/70 p-4 dark:bg-gray-800/60'>
            <div className='flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300'>
              <Sparkles className='h-4 w-4 shrink-0 text-brass' />
              <span>
                <strong>Sandbox Mode:</strong> Live Waffo gateway keys are not set yet (configure in dashboard-sandbox.waffo.com). Preview Pro Studio &amp; Vector/4K exports immediately:
              </span>
            </div>
            <button
              type='button'
              onClick={() => activateDemoPro('pro')}
              className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600'
            >
              <Zap className='h-3.5 w-3.5' /> Enable Demo Pro Preview
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
