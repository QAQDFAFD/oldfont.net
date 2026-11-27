'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import { Check, Crown, Sparkles, X, Zap } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import {
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  PAYWALL_COPY,
  PRICING_PLANS,
  type BillingInterval,
  type PlanTier
} from '@/lib/billing'

export default function UpgradeModal() {
  const {
    user,
    paywallTrigger,
    closePaywall,
    openAuthModal,
    waffoConfigured,
    activateDemoPro,
    startCheckout
  } = useUser()
  const [interval, setInterval] = useState<BillingInterval>('yearly')
  const [selectedPlan, setSelectedPlan] = useState<Exclude<PlanTier, 'free'>>('pro')
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!paywallTrigger) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePaywall()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closePaywall, paywallTrigger])

  if (!paywallTrigger) return null

  const copy = PAYWALL_COPY[paywallTrigger] ?? PAYWALL_COPY.general
  const paidPlans = [
    PRICING_PLANS.find(p => p.id === 'starter')!,
    PRICING_PLANS.find(p => p.id === 'pro')!,
    PRICING_PLANS.find(p => p.id === 'studio')!
  ]

  const handleSelectPlan = async (planId: Exclude<PlanTier, 'free'>, planInterval: BillingInterval) => {
    setSelectedPlan(planId)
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
      onClick={closePaywall}
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'
    >
      <div
        onClick={e => e.stopPropagation()}
        className='animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-line-strong bg-parchment p-6 text-ink shadow-2xl dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark sm:p-8'
      >
        <button
          type='button'
          onClick={closePaywall}
          aria-label='Close upgrade dialog'
          className='absolute right-4 top-4 rounded-lg p-2 text-muted transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10'
        >
          <X className='h-5 w-5' />
        </button>

        <div className='max-w-2xl space-y-2'>
          <span className='inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-brass dark:border-line-dark dark:bg-[#1c1b18]'>
            <Crown className='h-3.5 w-3.5' /> OldFont Studio Pro
          </span>
          <h2 id='upgrade-modal-title' className='font-display text-2xl font-bold sm:text-3xl'>
            {copy.title}
          </h2>
          <p className='text-sm text-muted dark:text-muted-dark sm:text-base'>{copy.subtitle}</p>
        </div>

        {PAYMENTS_TEMPORARILY_PAUSED && (
          <div className='mt-4 flex flex-col justify-between gap-3 rounded-xl border border-amber-300/80 bg-amber-50/90 p-4 text-ink dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-100 sm:flex-row sm:items-center'>
            <div className='space-y-1'>
              <span className='inline-block rounded-full bg-amber-600/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300'>
                {PAYMENTS_PAUSED_NOTICE.badge}
              </span>
              <p className='text-sm font-semibold'>{PAYMENTS_PAUSED_NOTICE.title}</p>
              <p className='text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90'>
                {PAYMENTS_PAUSED_NOTICE.body}
              </p>
            </div>
            <div className='shrink-0'>
              {!user.email ? (
                <button
                  type='button'
                  onClick={e => {
                    e.stopPropagation()
                    closePaywall()
                    openAuthModal(
                      'Sign in with your email to enjoy 5 free AI generations every day while paid plans are finalized.'
                    )
                  }}
                  className='w-full rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412] sm:w-auto'
                >
                  Sign in Free (5 Daily AI Credits)
                </button>
              ) : (
                <span className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-700/15 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'>
                  Signed in · {user.credits} free AI credits left today
                </span>
              )}
            </div>
          </div>
        )}

        <ul className='mt-4 grid gap-2 sm:grid-cols-3'>
          {copy.benefits.map(benefit => (
            <li
              key={benefit}
              className='flex items-start gap-2 rounded-xl border border-line bg-white p-3 text-xs font-medium dark:border-line-dark dark:bg-[#1c1b18]'
            >
              <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
          <div className='relative inline-grid grid-cols-2 rounded-lg border border-line-strong bg-white p-1 dark:border-line-dark dark:bg-[#1c1b18]'>
            <span
              aria-hidden='true'
              className={clsx(
                'pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-md bg-ink transition-transform duration-300 ease-out dark:bg-[#f3f0ea]',
                interval === 'yearly' ? 'translate-x-0' : 'translate-x-full'
              )}
            />
            <button
              type='button'
              onClick={() => setInterval('yearly')}
              className={clsx(
                'relative z-10 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                interval === 'yearly' ? 'text-[#FAF8F4] dark:text-[#151412]' : 'text-ink dark:text-ink-dark'
              )}
            >
              Yearly (Save 42%)
            </button>
            <button
              type='button'
              onClick={() => setInterval('monthly')}
              className={clsx(
                'relative z-10 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                interval === 'monthly' ? 'text-[#FAF8F4] dark:text-[#151412]' : 'text-ink dark:text-ink-dark'
              )}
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

        <div role='radiogroup' aria-label='Select upgrade tier' className='mt-5 grid gap-4 md:grid-cols-3'>
          {paidPlans.map(plan => {
            const planId = plan.id as Exclude<PlanTier, 'free'>
            const isSelected = selectedPlan === planId
            const isStarter = planId === 'starter'
            const planInterval: BillingInterval = isStarter ? 'one_time' : interval
            const displayPrice = isStarter
              ? '$4.99'
              : interval === 'yearly'
                ? `$${plan.yearlyMonthlyEquivalentUsd}`
                : `$${plan.monthlyPriceUsd}`
            const suffix = isStarter
              ? 'one-time'
              : interval === 'yearly'
                ? `/mo ($${plan.yearlyPriceUsd}/yr)`
                : '/mo'

            return (
              <div
                key={plan.id}
                role='radio'
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => setSelectedPlan(planId)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedPlan(planId)
                  }
                }}
                className={clsx(
                  'flex cursor-pointer flex-col justify-between rounded-xl bg-white p-5 transition-all duration-200 dark:bg-[#1c1b18]',
                  isSelected
                    ? '-translate-y-0.5 border-2 border-ink shadow-lg ring-4 ring-ink/5 dark:border-[#f3f0ea] dark:ring-white/10'
                    : 'border border-line hover:-translate-y-0.5 hover:border-ink/40 dark:border-line-dark'
                )}
              >
                <div>
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex items-center gap-2'>
                      <span
                        aria-hidden='true'
                        className={clsx(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition',
                          isSelected
                            ? 'border-ink bg-ink text-[#FAF8F4] dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                            : 'border-line-strong dark:border-line-dark'
                        )}
                      >
                        {isSelected && <Check className='h-2.5 w-2.5 animate-pop-check' />}
                      </span>
                      <h3 className='font-semibold text-ink dark:text-ink-dark'>{plan.name}</h3>
                    </div>

                    {plan.badge && (
                      <span
                        className={clsx(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          planId === 'pro'
                            ? 'bg-brass text-white'
                            : 'border border-line bg-parchment text-muted dark:border-line-dark dark:bg-paper-dark'
                        )}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className='mt-2.5 text-3xl font-bold text-ink dark:text-ink-dark'>
                    {displayPrice}{' '}
                    <span className='text-xs font-normal text-muted dark:text-muted-dark'>{suffix}</span>
                  </p>
                  <p className='mt-1 text-xs text-muted dark:text-muted-dark'>{plan.tagline}</p>

                  <ul className='mt-4 space-y-2 text-xs text-gray-700 dark:text-gray-300'>
                    {plan.highlights.slice(0, 4).map(item => (
                      <li key={item} className='flex items-start gap-1.5'>
                        <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type='button'
                  disabled={loadingPlan === planId}
                  onClick={e => {
                    e.stopPropagation()
                    void handleSelectPlan(planId, planInterval)
                  }}
                  className={clsx(
                    'mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50',
                    isSelected
                      ? 'bg-ink text-[#FAF8F4] shadow hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
                      : 'border border-line-strong bg-parchment text-ink hover:border-ink dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
                  )}
                >
                  {loadingPlan === planId
                    ? 'Connecting...'
                    : PAYMENTS_TEMPORARILY_PAUSED
                      ? PAYMENTS_PAUSED_NOTICE.ctaLabel
                      : plan.ctaLabel}
                </button>
              </div>
            )
          })}
        </div>

        {statusMessage && (
          <div className='mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
            {statusMessage}
          </div>
        )}

        {!PAYMENTS_TEMPORARILY_PAUSED && !waffoConfigured && (
          <div className='mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line-strong bg-white p-4 dark:border-line-dark dark:bg-[#1c1b18]'>
            <div className='flex items-center gap-2 text-xs text-muted dark:text-muted-dark'>
              <Sparkles className='h-4 w-4 shrink-0 text-brass' />
              <span>
                <strong>Sandbox Mode:</strong> Live Waffo gateway keys are not set yet. Preview Pro Studio &amp; Vector/4K exports immediately:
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
