'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Crown, Sparkles, X } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import {
  FREE_DAILY_AI_PREVIEW_RENDERS,
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  PAYWALL_COPY,
  PRICING_PLANS,
  type PlanTier
} from '@/lib/billing'

export default function UpgradeModal() {
  const { user, paywallTrigger, closePaywall, openAuthModal, startCheckout } = useUser()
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
  const proPlan = PRICING_PLANS.find(p => p.id === 'pro')!

  const handleSelectPlan = async (planId: Exclude<PlanTier, 'free'>) => {
    setLoadingPlan(planId)
    setStatusMessage(null)
    const result = await startCheckout(planId, 'one_time')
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
        className='animate-modal-in relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line-strong bg-parchment p-6 text-ink shadow-2xl dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark sm:p-8'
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
            <Crown className='h-3.5 w-3.5' /> Pro Export Pass · $4.99 One-Time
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
                      `Sign in with your email to enjoy ${FREE_DAILY_AI_PREVIEW_RENDERS} free AI preview renders every day while paid checkout is paused.`
                    )
                  }}
                  className='min-h-11 w-full rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412] sm:w-auto'
                >
                  Sign in Free ({FREE_DAILY_AI_PREVIEW_RENDERS} Daily AI Previews)
                </button>
              ) : (
                <span className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-700/15 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'>
                  Signed in · {user.credits} free daily previews left today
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

        <div className='mt-6 rounded-2xl border-2 border-ink bg-white p-5 dark:border-[#f3f0ea] dark:bg-[#1c1b18]'>
          <div className='flex flex-wrap items-start justify-between gap-3'>
            <div>
              <h3 className='flex items-center gap-2 text-lg font-bold'>
                <Crown className='h-4 w-4 text-brass' /> {proPlan.name}
              </h3>
              <p className='mt-1 text-xs text-muted dark:text-muted-dark'>{proPlan.tagline}</p>
            </div>
            <div className='text-right'>
              <p className='text-3xl font-bold'>$4.99</p>
              <p className='text-xs text-muted dark:text-muted-dark'>one-time · zero auto-renewal</p>
            </div>
          </div>
          <ul className='mt-4 grid gap-2 sm:grid-cols-2'>
            {proPlan.highlights.map(item => (
              <li key={item} className='flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300'>
                <Check className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brass' />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button
            type='button'
            disabled={loadingPlan === 'pro'}
            onClick={() => void handleSelectPlan('pro')}
            className='mt-5 min-h-11 w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-[#FAF8F4] shadow transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            {loadingPlan === 'pro'
              ? 'Checking checkout...'
              : PAYMENTS_TEMPORARILY_PAUSED
                ? PAYMENTS_PAUSED_NOTICE.ctaLabel
                : proPlan.ctaLabel}
          </button>
        </div>

        {statusMessage && (
          <div className='mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
            {statusMessage}
          </div>
        )}

        <div className='mt-4 flex flex-wrap items-center justify-between gap-2 text-xs'>
          <span className='inline-flex items-center gap-1 text-muted dark:text-muted-dark'>
            <Sparkles className='h-3.5 w-3.5 text-brass' />
            Creem Merchant of Record · instant digital delivery · 14-day refund policy
          </span>
          <Link
            href='/pricing'
            onClick={closePaywall}
            className='font-semibold text-brass underline underline-offset-4'
          >
            Compare Free &amp; Pro Export Pass →
          </Link>
        </div>
      </div>
    </div>
  )
}
