'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Crown, Sparkles } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import {
  FREE_DAILY_AI_PREVIEW_RENDERS,
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  PRICING_PLANS,
  type PlanTier
} from '@/lib/billing'

export default function PricingSection() {
  const { user, resetDemoToFree, startCheckout, openAuthModal } = useUser()
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleCheckout = async (planId: Exclude<PlanTier, 'free'>) => {
    setLoadingPlan(planId)
    setMessage(null)
    const result = await startCheckout(planId, 'one_time')
    setLoadingPlan(null)
    if (!result.ok && result.message) {
      setMessage(result.message)
    }
  }

  return (
    <div data-testid='pricing-tiers' className='space-y-8'>
      {PAYMENTS_TEMPORARILY_PAUSED && (
        <div className='mx-auto flex max-w-4xl flex-col justify-between gap-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-5 text-ink shadow-sm md:flex-row md:items-center dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-100'>
          <div className='space-y-1.5'>
            <span className='inline-block rounded-full bg-amber-600/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-300'>
              {PAYMENTS_PAUSED_NOTICE.badge}
            </span>
            <h2 className='text-base font-bold sm:text-lg'>{PAYMENTS_PAUSED_NOTICE.title}</h2>
            <p className='max-w-3xl text-xs leading-relaxed text-amber-900 dark:text-amber-100'>
              {PAYMENTS_PAUSED_NOTICE.body}
            </p>
          </div>
          <div className='shrink-0'>
            {!user.email ? (
              <button
                type='button'
                onClick={() =>
                  openAuthModal(
                    `Sign in with your email to enjoy ${FREE_DAILY_AI_PREVIEW_RENDERS} free AI preview renders every day while paid checkout is paused.`
                  )
                }
                className='min-h-11 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
              >
                Sign in Free for {FREE_DAILY_AI_PREVIEW_RENDERS} Daily AI Previews
              </button>
            ) : (
              <span className='inline-flex items-center gap-1.5 rounded-xl bg-emerald-700/15 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200'>
                Signed in · {user.credits} / {FREE_DAILY_AI_PREVIEW_RENDERS} daily AI previews available
              </span>
            )}
          </div>
        </div>
      )}

      <div className='flex flex-col items-center justify-center gap-2 text-center'>
        <p className='text-xs font-semibold uppercase tracking-[0.14em] text-brass'>
          Two Simple Tiers · No Subscription Required
        </p>
        {user.demoMode && (
          <div className='flex items-center gap-3 rounded-full border border-emerald-400/50 bg-emerald-50 px-4 py-1.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'>
            <span>
              Demo {user.plan === 'pro' ? 'PRO EXPORT PASS' : 'FREE'} preview active ({user.credits} credits)
            </span>
            <button type='button' onClick={resetDemoToFree} className='inline-flex min-h-11 items-center underline'>
              Reset to Free
            </button>
          </div>
        )}
      </div>

      <div className='mx-auto grid max-w-4xl items-stretch gap-6 md:grid-cols-2'>
        {PRICING_PLANS.map(plan => {
          const isPro = plan.id === 'pro'
          const isCurrent = user.plan === plan.id
          const displayPrice = plan.id === 'free' ? '$0' : '$4.99'
          const priceSuffix =
            plan.id === 'free' ? 'forever · no account required' : 'One-Time · Zero Auto-Renewal'

          return (
            <article
              key={plan.id}
              className={
                isPro
                  ? 'relative flex h-full flex-col justify-between rounded-2xl border-2 border-brass bg-[#151412] p-6 text-[#f7f4eb] shadow-2xl sm:p-7 md:-translate-y-1'
                  : 'relative flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 text-ink shadow-soft dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark sm:p-7'
              }
            >
              <div>
                <div className='flex items-start justify-between gap-2'>
                  <h2
                    className={
                      isPro
                        ? 'text-xl font-bold text-white'
                        : 'text-xl font-bold text-ink dark:text-ink-dark'
                    }
                  >
                    {plan.name}
                  </h2>
                  {plan.badge && (
                    <span
                      className={
                        isPro
                          ? 'rounded-full bg-[#e8c15a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#151412]'
                          : 'rounded-full border border-line bg-parchment px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                      }
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p
                  className={
                    isPro
                      ? 'mt-2 text-sm leading-relaxed text-[#d9d3c7]'
                      : 'mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300'
                  }
                >
                  {plan.tagline}
                </p>

                <div
                  className={
                    isPro
                      ? 'mt-5 border-b border-[#3a352e] pb-5'
                      : 'mt-5 border-b border-line pb-5 dark:border-line-dark'
                  }
                >
                  <div className='flex items-baseline gap-2'>
                    <p className='text-4xl font-bold'>{displayPrice}</p>
                    <p
                      className={
                        isPro ? 'text-xs font-semibold text-[#e8c15a]' : 'text-xs text-muted dark:text-muted-dark'
                      }
                    >
                      {priceSuffix}
                    </p>
                  </div>
                  <p
                    className={
                      isPro
                        ? 'mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#5a4a2c] bg-[#262116] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#f0d78c]'
                        : 'mt-3 inline-flex items-center gap-1 rounded-md bg-parchment px-2.5 py-1 font-mono text-[11px] font-semibold text-brass dark:bg-[#1c1b18]'
                    }
                  >
                    <Sparkles className='h-3 w-3' /> {plan.creditsLabel}
                  </p>
                </div>

                <p
                  className={
                    isPro
                      ? 'mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e8c15a]'
                      : 'mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-brass'
                  }
                >
                  {isPro ? 'What You Get — 4 Real Deliverables' : 'Included Free Forever'}
                </p>
                <ul className='mt-2.5 space-y-2.5'>
                  {plan.highlights.map(item => (
                    <li key={item} className='flex items-start gap-2'>
                      <Check
                        className={
                          isPro
                            ? 'mt-0.5 h-4 w-4 shrink-0 text-[#e8c15a]'
                            : 'mt-0.5 h-4 w-4 shrink-0 text-brass'
                        }
                      />
                      <span
                        className={
                          isPro
                            ? 'text-xs leading-relaxed text-[#f3f0ea]'
                            : 'text-xs leading-relaxed text-gray-800 dark:text-gray-200'
                        }
                      >
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className='mt-6'>
                {plan.id === 'free' ? (
                  <Link
                    href='/old-font-generator'
                    className='flex min-h-11 w-full items-center justify-center rounded-xl bg-ink px-4 py-3 text-center text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
                  >
                    {isCurrent ? 'Open Free Studio →' : 'Start Free Studio →'}
                  </Link>
                ) : (
                  <button
                    type='button'
                    disabled={loadingPlan === plan.id}
                    onClick={() => void handleCheckout(plan.id as Exclude<PlanTier, 'free'>)}
                    className='flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#e8c15a] px-4 py-3 text-sm font-bold text-[#151412] transition hover:bg-[#f2d27e] active:scale-[0.98] disabled:opacity-60'
                  >
                    <Crown className='h-4 w-4' />
                    {loadingPlan === plan.id
                      ? 'Checking checkout...'
                      : PAYMENTS_TEMPORARILY_PAUSED
                        ? PAYMENTS_PAUSED_NOTICE.ctaLabel
                        : plan.ctaLabel}
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {message && (
        <div className='mx-auto max-w-4xl rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
          <p>{message}</p>
        </div>
      )}

      <p className='mx-auto max-w-3xl text-center text-xs leading-relaxed text-muted dark:text-muted-dark'>
        Payments are handled by Creem as Merchant of Record once checkout opens, with 100% instant digital fulfillment.
        Read our{' '}
        <Link href='/terms#refunds' className='inline-flex min-h-11 items-center underline underline-offset-4'>
          14-day refund policy
        </Link>
        .
      </p>
    </div>
  )
}
