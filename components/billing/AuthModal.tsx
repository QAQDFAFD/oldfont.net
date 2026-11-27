'use client'

import { useState } from 'react'
import { Mail, X } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, signInWithEmail, supabaseConfigured } = useUser()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null)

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
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'
    >
      <div className='relative w-full max-w-md rounded-2xl border border-brass/40 bg-parchment p-6 text-ink shadow-2xl dark:bg-gray-900 dark:text-gray-100'>
        <button
          type='button'
          onClick={closeAuthModal}
          aria-label='Close sign in dialog'
          className='absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-black/5 hover:text-ink dark:hover:bg-white/10'
        >
          <X className='h-5 w-5' />
        </button>

        <div className='space-y-2'>
          <h2 id='auth-modal-title' className='font-display text-2xl font-bold'>
            Sign in to OldFont Studio
          </h2>
          <p className='text-sm text-gray-600 dark:text-gray-300'>
            {supabaseConfigured
              ? 'Enter your email for a passwordless magic link to sync your credits, saved projects, and Pro license.'
              : 'Free tools never require sign-in. Enter your email to start a local workspace profile for your drafts and Pro preview.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className='mt-5 space-y-4'>
          <div>
            <label htmlFor='studio-auth-email' className='block text-xs font-semibold uppercase tracking-wide'>
              Email address
            </label>
            <div className='mt-1.5 flex items-center gap-2 rounded-lg border border-brass/40 bg-white px-3 py-2 dark:bg-gray-800'>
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
            className='w-full rounded-lg bg-brass px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brass/90 disabled:opacity-50'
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
