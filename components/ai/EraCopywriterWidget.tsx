'use client'

import { useState } from 'react'
import { Copy, Sparkles } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { AI_CREDIT_COSTS } from '@/lib/billing'
import { ERA_REWRITE_OPTIONS, type EraStyleId } from '@/lib/era-rewriter'

export default function EraCopywriterWidget({
  defaultEra = 'medieval',
  onApplyText
}: {
  defaultEra?: EraStyleId
  onApplyText?: (text: string, recommendedFontId?: string) => void
}) {
  const { user, consumeCredits, openAuthModal, openPaywall, setServerQuotaRemaining } = useUser()
  const [input, setInput] = useState('Welcome to our grand evening celebration.')
  const [era, setEra] = useState<EraStyleId>(defaultEra)
  const [output, setOutput] = useState('')
  const [recommendedFont, setRecommendedFont] = useState<string | undefined>()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleRewrite = async () => {
    if (!input.trim()) return
    if (!consumeCredits(AI_CREDIT_COSTS.eraRewrite, `era_rewrite_${era}`)) return
    setLoading(true)
    setCopied(false)
    setErrorMessage(null)
    try {
      const res = await fetch('/api/ai/era-rewrite', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: input, era })
      })
      const data = (await res.json()) as {
        rewritten?: string
        recommendedFontId?: string
        remainingToday?: number
        code?: string
        error?: string
      }
      if (typeof data.remainingToday === 'number') {
        setServerQuotaRemaining(data.remainingToday)
      }
      if (!res.ok) {
        if (res.status === 401) {
          openAuthModal(data.error)
        } else if (res.status === 429 && data.code === 'QUOTA_EXCEEDED') {
          openPaywall('ai_credits')
        }
        setErrorMessage(data.error || 'Era rewrite failed.')
        return
      }
      if (data.rewritten) {
        setOutput(data.rewritten)
        setRecommendedFont(data.recommendedFontId)
        trackFontEvent('ai_generate_success', era, 'era_rewrite')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!output) return
    await navigator.clipboard.writeText(output).catch(() => {})
    setCopied(true)
  }

  return (
    <section className='rounded-xl border border-brass/30 bg-parchment/40 p-5 dark:bg-gray-900'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div>
          <span className='inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-brass'>
            <Sparkles className='h-3.5 w-3.5' /> AI Historical Copywriter ({AI_CREDIT_COSTS.eraRewrite} Credit)
          </span>
          <h3 className='text-lg font-semibold text-ink dark:text-gray-100'>
            Rewrite Modern English into Authentic Era Phrasing
          </h3>
        </div>
        <span className='text-xs font-medium text-gray-600 dark:text-gray-300'>Credits left: {user.credits}</span>
      </div>

      <div className='mt-3 grid gap-3 md:grid-cols-12'>
        <input
          type='text'
          value={input}
          onChange={e => setInput(e.target.value)}
          maxLength={240}
          aria-label='Modern phrase to rewrite'
          className='rounded-lg border border-brass/30 bg-white px-3 py-2 text-sm text-ink md:col-span-6 dark:bg-gray-800 dark:text-gray-100'
          placeholder='Type modern English sentence...'
        />
        <select
          value={era}
          onChange={e => setEra(e.target.value as EraStyleId)}
          aria-label='Historical era tone'
          className='rounded-lg border border-brass/30 bg-white px-3 py-2 text-sm text-ink md:col-span-3 dark:bg-gray-800 dark:text-gray-100'
        >
          {ERA_REWRITE_OPTIONS.map(opt => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type='button'
          disabled={loading || !input.trim()}
          onClick={handleRewrite}
          className='rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 md:col-span-3 dark:bg-[#f3f0ea] dark:text-[#151412]'
        >
          {loading ? 'Rewriting...' : 'Rewrite for Era'}
        </button>
      </div>

      {errorMessage && (
        <p className='mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300'>
          {errorMessage}
        </p>
      )}

      {output && (
        <div className='mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brass/25 bg-white p-3 dark:bg-gray-800'>
          <p className='font-display text-base italic text-ink dark:text-gray-100'>{output}</p>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={handleCopy}
              className='inline-flex items-center gap-1 rounded-md border border-brass/30 px-2.5 py-1 text-xs font-semibold text-ink dark:text-gray-100'
            >
              <Copy className='h-3 w-3' /> {copied ? 'Copied' : 'Copy'}
            </button>
            {onApplyText && (
              <button
                type='button'
                onClick={() => onApplyText(output, recommendedFont)}
                className='rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white dark:bg-brass'
              >
                Load into Studio
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
