'use client'

import { useEffect, useState } from 'react'
import { Mail, X } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'

export default function AuthModal() {
  const { isAuthModalOpen, authPromptReason, closeAuthModal, signInWithEmail, supabaseConfigured } = useUser()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null)

  useEffect(() => {
    if (!isAuthModalOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeAuthModal, isAuthModalOpen])

  if (!isAuthModalOpen) return null

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setFeedback(null)
    const result = await signInWithEmail(email)
    setFeedback(result)
    setSubmitting(false)
  }

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-labelledby='auth-modal-title'
      onClick={closeAuthModal}
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'
    >
      <div
        onClick={e => e.stopPropagation()}
        className='animate-modal-in relative w-full max-w-md rounded-2xl border border-line-strong bg-parchment p-6 text-ink shadow-2xl dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
      >
        <button
          type='button'
          onClick={closeAuthModal}
          aria-label='Close sign in dialog'
          className='absolute right-4 top-4 rounded-lg p-2 text-muted transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10'
        >
          <X className='h-5 w-5' />
        </button>

        <div className='space-y-2'>
          <h2 id='auth-modal-title' className='font-display text-2xl font-bold'>
            Sign in to OldFont Studio
          </h2>
          {authPromptReason && (
            <p className='rounded-lg border border-brass/30 bg-brass/10 px-3 py-2 text-xs font-medium text-ink dark:text-ink-dark'>
              {authPromptReason}
            </p>
          )}
          <p className='text-sm text-muted dark:text-muted-dark'>
            {supabaseConfigured
              ? 'Enter your email for a passwordless magic link to unlock 2 free daily AI preview renders, sync credits, and Pro Export Pass access.'
              : 'Unicode copy & font previews never need sign-in. Sign in with your email to unlock 2 free daily AI preview renders (Gemini material lettering & AI tattoo try-on).'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className='mt-5 space-y-4'>
          <div>
            <label htmlFor='studio-auth-email' className='block font-mono text-xs font-semibold uppercase tracking-wide text-muted'>
              Email address
            </label>
            <div className='mt-1.5 flex items-center gap-2 rounded-lg border border-line-strong bg-white px-3 py-2.5 dark:border-line-dark dark:bg-[#1c1b18]'>
              <Mail className='h-4 w-4 text-brass' />
              <input
                id='studio-auth-email'
                type='email'
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder='you@studio.com'
                className='w-full bg-transparent text-sm outline-none'
              />
            </div>
          </div>
          <button
            type='submit'
            disabled={submitting}
            className='w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            {submitting ? 'Sending...' : supabaseConfigured ? 'Send Magic Link' : 'Continue to Studio'}
          </button>
        </form>

        {feedback && (
          <p
            className={`mt-3 rounded-lg p-3 text-xs ${
              feedback.ok
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200'
            }`}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </div>
  )
}
