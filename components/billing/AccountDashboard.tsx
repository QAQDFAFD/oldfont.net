'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { CreditCard, Crown, FileCheck2, LogOut, Sparkles, Trash2 } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { PAYMENTS_TEMPORARILY_PAUSED } from '@/lib/billing'
import { downloadLicenseCertificate } from '@/lib/license-certificate'

export default function AccountDashboard() {
  const {
    user,
    hasProExports,
    savedDesigns,
    waffoConfigured,
    openAuthModal,
    openPaywall,
    syncAccountState,
    deleteDesign,
    signOut,
    activateDemoPro,
    resetDemoToFree
  } = useUser()

  useEffect(() => {
    syncAccountState()
  }, [syncAccountState])

  const handleOpenBillingPortal = async () => {
    const res = await fetch('/api/waffo/portal', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ subscriptionId: user.waffoSubscriptionId })
    })
    const data = (await res.json()) as { url?: string; message?: string; error?: string }
    if (data.url) {
      window.location.href = data.url
    } else {
      alert(data.message || data.error || 'Waffo billing portal is available after your first live subscription.')
    }
  }

  return (
    <div className='space-y-8'>
      {/* Plan & Credits Overview */}
      <div className='grid gap-5 md:grid-cols-3'>
        <div className='rounded-2xl border border-brass/30 bg-white p-5 shadow-soft dark:bg-gray-900'>
          <p className='text-xs font-semibold uppercase tracking-wide text-gray-500'>Account Status</p>
          <p className='mt-2 text-lg font-bold text-ink dark:text-gray-100'>
            {user.email || 'Guest Studio Session'}
          </p>
          <div className='mt-3 flex flex-wrap gap-2'>
            {!user.email ? (
              <button
                type='button'
                onClick={openAuthModal}
                className='rounded-lg bg-brass px-3 py-1.5 text-xs font-semibold text-white hover:bg-brass/90'
              >
                Sign in with Email
              </button>
            ) : (
              <button
                type='button'
                onClick={signOut}
                className='inline-flex items-center gap-1 rounded-lg border border-brass/30 px-3 py-1.5 text-xs font-semibold text-ink dark:text-gray-200'
              >
                <LogOut className='h-3.5 w-3.5' /> Sign Out
              </button>
            )}
          </div>
        </div>

        <div className='rounded-2xl border border-brass/30 bg-white p-5 shadow-soft dark:bg-gray-900'>
          <p className='text-xs font-semibold uppercase tracking-wide text-gray-500'>Current Tier</p>
          <p className='mt-2 flex items-center gap-2 text-lg font-bold text-ink dark:text-gray-100'>
            <Crown className='h-5 w-5 text-brass' />
            {user.plan === 'pro' ? 'PRO EXPORT PASS' : 'FREE'} {user.demoMode ? '(Demo)' : ''}
          </p>
          <div className='mt-3 flex flex-wrap gap-2'>
            {!hasProExports ? (
              <div className='space-y-1.5'>
                <button
                  type='button'
                  onClick={() => openPaywall('general')}
                  className='rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white dark:bg-brass'
                >
                  {PAYMENTS_TEMPORARILY_PAUSED ? 'Pro Export Pass Coming Soon' : 'Get Pro Export Pass ($4.99)'}
                </button>
                {PAYMENTS_TEMPORARILY_PAUSED && (
                  <p className='text-[11px] text-gray-500 dark:text-gray-400'>
                    Paid billing is temporarily paused · Enjoy 2 free AI preview renders daily.
                  </p>
                )}
              </div>
            ) : waffoConfigured && user.waffoSubscriptionId ? (
              <button
                type='button'
                onClick={handleOpenBillingPortal}
                className='inline-flex items-center gap-1 rounded-lg border border-brass/40 px-3 py-1.5 text-xs font-semibold text-ink dark:text-gray-200'
              >
                <CreditCard className='h-3.5 w-3.5' /> Manage Subscription
              </button>
            ) : (
              <button
                type='button'
                onClick={resetDemoToFree}
                className='rounded-lg border border-brass/40 px-3 py-1.5 text-xs font-semibold text-ink dark:text-gray-200'
              >
                Switch Back to Free
              </button>
            )}
            {!PAYMENTS_TEMPORARILY_PAUSED && !waffoConfigured && !hasProExports && (
              <button
                type='button'
                onClick={() => activateDemoPro('pro')}
                className='rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white'
              >
                Enable Demo Pro
              </button>
            )}
          </div>
        </div>

        <div className='rounded-2xl border border-brass/30 bg-white p-5 shadow-soft dark:bg-gray-900'>
          <p className='text-xs font-semibold uppercase tracking-wide text-gray-500'>AI Credits Balance</p>
          <p className='mt-2 flex items-center gap-2 text-2xl font-bold text-brass'>
            <Sparkles className='h-5 w-5' />
            {user.credits}
          </p>
          <p className='mt-1 text-xs text-gray-600 dark:text-gray-300'>
            Use credits across AI Text Effects, Tattoo Skin Try-On, Era Rewriter, and Font Finder.
          </p>
        </div>
      </div>

      {/* Commercial License Quick Issue */}
      <section className='flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brass/30 bg-parchment/50 p-5 dark:bg-gray-900'>
        <div>
          <h2 className='text-lg font-semibold text-ink dark:text-gray-100'>Commercial &amp; POD License Certificates</h2>
          <p className='text-xs text-gray-600 dark:text-gray-300'>
            Generate an official asset provenance certificate for Etsy, Shopify, or client deliverables.
          </p>
        </div>
        <button
          type='button'
          onClick={() => {
            if (!hasProExports) {
              openPaywall('commercial_license')
              return
            }
            downloadLicenseCertificate({
              holderEmail: user.email ?? undefined,
              plan: user.plan,
              designTitle: 'OldFont Studio Commercial Asset',
              fontName: 'SIL Open Font / Studio Collection',
              fontLicense: 'SIL Open Font License 1.1 / Commercial POD Grant',
              outputFormat: '4K PNG & Outlined Vector SVG'
            })
          }}
          className='inline-flex items-center gap-1.5 rounded-xl bg-brass px-4 py-2.5 text-xs font-semibold text-white hover:bg-brass/90'
        >
          <FileCheck2 className='h-4 w-4' />
          {hasProExports ? 'Download Certificate' : 'Unlock License Certificate'}
        </button>
      </section>

      {/* Saved Drafts */}
      <section className='space-y-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-xl font-semibold text-ink dark:text-gray-100'>
            Saved Studio Drafts ({savedDesigns.length})
          </h2>
          <Link href='/old-font-generator' className='text-xs font-semibold text-brass underline'>
            Open Studio →
          </Link>
        </div>

        {savedDesigns.length === 0 ? (
          <div className='rounded-2xl border border-dashed border-brass/40 bg-white p-8 text-center text-sm text-gray-500 dark:bg-gray-900'>
            No saved drafts yet. Click &ldquo;Save Draft&rdquo; inside any OldFont Studio generator to store your typography settings here.
          </div>
        ) : (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {savedDesigns.map(design => (
              <div
                key={design.id}
                className='flex flex-col justify-between rounded-xl border border-brass/30 bg-white p-4 shadow-sm dark:bg-gray-900'
              >
                <div>
                  <span className='rounded-full bg-parchment px-2 py-0.5 text-[10px] font-semibold uppercase text-brass'>
                    {design.toolType}
                  </span>
                  <h3 className='mt-2 font-semibold text-ink dark:text-gray-100'>{design.title}</h3>
                  <p className='mt-1 text-xs text-gray-500'>
                    Saved {new Date(design.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className='mt-4 flex items-center justify-between border-t border-brass/15 pt-3'>
                  <Link href='/old-font-generator' className='text-xs font-semibold text-brass underline'>
                    Open in Studio
                  </Link>
                  <button
                    type='button'
                    onClick={() => deleteDesign(design.id)}
                    aria-label={`Delete ${design.title}`}
                    className='text-xs text-gray-500 hover:text-red-600'
                  >
                    <Trash2 className='h-4 w-4' />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
