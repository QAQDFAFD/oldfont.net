'use client'

import { useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import { Check, Crown, Sparkles, Zap } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import SpotlightCard from '@/components/ui/SpotlightCard'
import {
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  PRICING_PLANS,
  type BillingInterval,
  type PlanTier
} from '@/lib/billing'

export default function PricingSection() {
  const { user, waffoConfigured, activateDemoPro, resetDemoToFree, startCheckout, openAuthModal } =
    useUser()
  const [interval, setInterval] = useState<BillingInterval>('yearly')
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('pro')
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleCheckout = async (planId: Exclude<PlanTier, 'free'>) => {
    setSelectedPlan(planId)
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
      {PAYMENTS_TEMPORARILY_PAUSED && (
        <div className='flex flex-col justify-between gap-4 rounded-2xl border border-amber-300/80 bg-amber-50/90 p-5 text-ink shadow-sm dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-100 md:flex-row md:items-center'>
          <div className='space-y-1.5'>
            <span className='inline-block rounded-full bg-amber-600/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300'>
              {PAYMENTS_PAUSED_NOTICE.badge}
            </span>
            <h2 className='text-base font-bold sm:text-lg'>{PAYMENTS_PAUSED_NOTICE.title}</h2>
            <p className='max-w-3xl text-xs leading-relaxed text-amber-900/90 sm:text-sm dark:text-amber-200/90'>
              {PAYMENTS_PAUSED_NOTICE.body}
            </p>
          </div>
          <div className='shrink-0'>
            {!user.email ? (
              <button
                type='button'
                onClick={e => {
                  e.stopPropagation()
                  openAuthModal(
                    'Sign in with your email to enjoy 5 free AI generations every day while paid plans are finalized.'
                  )
                }}
                className='rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
              >
                Sign in Free for 5 Daily AI Credits
              </button>
            ) : (
              <span className='inline-flex items-center gap-1.5 rounded-xl bg-emerald-700/15 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'>
                Signed in · {user.credits} / 5 daily AI credits available
              </span>
            )}
          </div>
        </div>
      )}

      <div className='flex flex-col items-center justify-center gap-3'>
        <div
          role='group'
          aria-label='Billing frequency'
          className='relative inline-grid grid-cols-2 rounded-xl border border-line-strong bg-white p-1 shadow-sm dark:border-line-dark dark:bg-paper-dark'
        >
          <span
            aria-hidden='true'
            className={clsx(
              'pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-ink transition-transform duration-300 ease-out dark:bg-[#f3f0ea]',
              interval === 'yearly' ? 'translate-x-0' : 'translate-x-full'
            )}
          />
          <button
            type='button'
            onClick={() => setInterval('yearly')}
            className={clsx(
              'relative z-10 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
              interval === 'yearly' ? 'text-[#FAF8F4] dark:text-[#151412]' : 'text-ink dark:text-ink-dark'
            )}
          >
            Annual Billing{' '}
            <span
              className={clsx(
                'ml-1 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                interval === 'yearly' ? 'bg-brass text-white' : 'bg-parchment text-brass'
              )}
            >
              -42%
            </span>
          </button>
          <button
            type='button'
            onClick={() => setInterval('monthly')}
            className={clsx(
              'relative z-10 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
              interval === 'monthly' ? 'text-[#FAF8F4] dark:text-[#151412]' : 'text-ink dark:text-ink-dark'
            )}
          >
            Monthly Billing
          </button>
        </div>

        <p className='text-xs text-muted dark:text-muted-dark'>
          Click any card below to compare and select a plan, or start free right away.
        </p>

        {user.demoMode && (
          <div className='flex items-center gap-3 rounded-full border border-emerald-400/50 bg-emerald-50 px-4 py-1.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'>
            <span>
              Demo {user.plan.toUpperCase()} Preview Active ({user.credits} credits)
            </span>
            <button type='button' onClick={resetDemoToFree} className='underline'>
              Reset to Free
            </button>
          </div>
        )}
      </div>

      <div role='radiogroup' aria-label='Choose OldFont Studio plan' className='grid gap-5 md:grid-cols-2 lg:grid-cols-4'>
        {PRICING_PLANS.map(plan => {
          const isCurrent = user.plan === plan.id
          const isSelected = selectedPlan === plan.id
          const isPopular = plan.id === 'pro'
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
                ? 'one-time · 7-day pass'
                : interval === 'yearly'
                  ? `/mo (billed $${plan.yearlyPriceUsd}/yr)`
                  : '/month'

          return (
            <SpotlightCard key={plan.id} className='h-full rounded-2xl'>
              <div
                role='radio'
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => setSelectedPlan(plan.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedPlan(plan.id)
                  }
                }}
                className={clsx(
                  'relative flex h-full cursor-pointer flex-col justify-between rounded-2xl bg-white p-6 transition-all duration-200 dark:bg-paper-dark',
                  isSelected
                    ? '-translate-y-1 border-2 border-ink shadow-xl ring-4 ring-ink/5 dark:border-[#f3f0ea] dark:ring-white/10'
                    : 'border border-line shadow-soft hover:-translate-y-0.5 hover:border-ink/40 dark:border-line-dark dark:hover:border-white/30'
                )}
              >
                <div>
                  <div className='flex items-start justify-between gap-2'>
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
                      <h2 className='text-lg font-bold text-ink dark:text-ink-dark'>{plan.name}</h2>
                    </div>

                    {plan.badge && (
                      <span
                        className={clsx(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                          isPopular
                            ? 'bg-brass text-white'
                            : 'border border-line bg-parchment text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                        )}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className='mt-2 text-xs leading-relaxed text-muted dark:text-muted-dark'>{plan.tagline}</p>

                  <div key={`${plan.id}-${interval}`} className='animate-fade-up mt-5 border-b border-line pb-5 dark:border-line-dark'>
                    <p className='text-3xl font-bold text-ink dark:text-ink-dark'>{displayPrice}</p>
                    <p className='text-xs text-muted dark:text-muted-dark'>{priceSuffix}</p>
                    <p className='mt-2.5 inline-flex items-center gap-1 rounded-md bg-parchment px-2.5 py-1 font-mono text-[11px] font-semibold text-brass dark:bg-[#1c1b18]'>
                      <Sparkles className='h-3 w-3' /> {plan.creditsLabel}
                    </p>
                  </div>

                  <ul className='mt-5 space-y-2.5 text-sm text-gray-700 dark:text-gray-300'>
                    {plan.highlights.map(item => (
                      <li key={item} className='flex items-start gap-2'>
                        <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                        <span className='text-xs leading-relaxed'>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className='mt-6'>
                  {plan.id === 'free' ? (
                    <Link
                      href='/old-font-generator'
                      onClick={e => e.stopPropagation()}
                      className={clsx(
                        'block w-full rounded-xl px-4 py-3 text-center text-sm font-semibold transition active:scale-[0.98]',
                        isSelected
                          ? 'bg-ink text-[#FAF8F4] dark:bg-[#f3f0ea] dark:text-[#151412]'
                          : 'border border-line-strong bg-parchment text-ink hover:border-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                      )}
                    >
                      {isCurrent ? 'Start Free Studio →' : 'Open Free Tools →'}
                    </Link>
                  ) : (
                    <button
                      type='button'
                      disabled={loadingPlan === plan.id}
                      onClick={e => {
                        e.stopPropagation()
                        void handleCheckout(plan.id as Exclude<PlanTier, 'free'>)
                      }}
                      className={clsx(
                        'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50',
                        isSelected
                          ? 'bg-ink text-[#FAF8F4] shadow-md hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412] dark:hover:bg-white'
                          : 'border border-line-strong bg-parchment text-ink hover:border-ink hover:bg-paper-subtle dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                      )}
                    >
                      {isPopular && <Crown className='h-4 w-4 text-brass' />}
                      {loadingPlan === plan.id
                        ? 'Starting Waffo checkout...'
                        : PAYMENTS_TEMPORARILY_PAUSED
                          ? PAYMENTS_PAUSED_NOTICE.ctaLabel
                          : isCurrent
                            ? `Current: ${plan.name}`
                            : plan.ctaLabel}
                    </button>
                  )}
                </div>
              </div>
            </SpotlightCard>
          )
        })}
      </div>

      {message && (
        <div className='rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
          <p>{message}</p>
        </div>
      )}

      {!PAYMENTS_TEMPORARILY_PAUSED && !waffoConfigured && (
        <div className='flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-line-strong bg-white p-5 dark:border-line-dark dark:bg-paper-dark'>
          <div className='space-y-1 text-sm'>
            <p className='font-semibold text-ink dark:text-ink-dark'>Local &amp; Staging Preview Mode</p>
            <p className='text-xs text-muted dark:text-muted-dark'>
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
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
            >
              Test Studio Max (1,200 Credits)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
