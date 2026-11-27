'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ImageIcon, Search, Sparkles } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { AI_CREDIT_COSTS } from '@/lib/billing'
import { fontOptions } from '@/lib/fonts'
import type { MatchedFontResult } from '@/lib/font-matcher'

const SAMPLE_CLUES = [
  { label: 'Old English Tattoo / Blackletter', hint: 'old english blackletter gothic tattoo' },
  { label: '1920s Newspaper / Vintage Serif', hint: 'vintage serif editorial newspaper' },
  { label: '1940s Typewriter Letter', hint: 'typewriter distressed courier' },
  { label: 'Wild West Wanted Poster', hint: 'western wanted poster wood type' }
]

export default function FontIdentifierTool() {
  const { user, consumeCredits } = useUser()
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [hint, setHint] = useState('')
  const [sampleText, setSampleText] = useState('Vintage Typography')
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [matches, setMatches] = useState<MatchedFontResult[]>([])

  const handleFileChange = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const runIdentify = async (overrideHint?: string) => {
    if (!consumeCredits(AI_CREDIT_COSTS.identifyFont, 'identify_font')) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai/identify-font', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview || '',
          hint: overrideHint ?? hint,
          inkDensity: 0.55
        })
      })
      const data = (await res.json()) as {
        summary?: string
        matches?: MatchedFontResult[]
      }
      setSummary(data.summary || null)
      setMatches(data.matches || [])
      trackFontEvent('ai_generate_success', 'font_identifier', 'font_identify')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className='space-y-6 rounded-2xl border border-brass/35 bg-white p-5 shadow-soft dark:bg-gray-900 sm:p-6'>
      <div className='flex flex-wrap items-center justify-between gap-2 border-b border-brass/20 pb-4'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            <Sparkles className='h-3.5 w-3.5' /> AI Visual Font Finder
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-gray-100 sm:text-2xl'>
            Identify Any Vintage, Gothic or Retro Font from an Image
          </h2>
        </div>
        <span className='rounded-lg bg-parchment px-3 py-1.5 text-xs font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'>
          Credits: {user.credits} · {AI_CREDIT_COSTS.identifyFont} credit / scan
        </span>
      </div>

      <div className='grid gap-6 md:grid-cols-12'>
        <div className='space-y-4 md:col-span-5'>
          <label className='flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brass/45 bg-parchment/40 p-5 text-center transition hover:border-brass dark:bg-gray-800/50'>
            {imagePreview ? (
              <img src={imagePreview} alt='Uploaded font sample' className='max-h-40 rounded object-contain' />
            ) : (
              <>
                <ImageIcon className='h-9 w-9 text-brass' />
                <p className='mt-2 text-sm font-semibold text-ink dark:text-gray-100'>
                  Upload poster, tattoo, or logo image
                </p>
                <p className='mt-1 text-xs text-gray-500'>PNG, JPG or WEBP up to 5MB</p>
              </>
            )}
            <input
              type='file'
              accept='image/*'
              className='sr-only'
              onChange={e => {
                const file = e.target.files?.[0]
                if (file) handleFileChange(file)
              }}
            />
          </label>

          <div>
            <label htmlFor='font-finder-hint' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
              Style Clues (optional — improves matching accuracy)
            </label>
            <input
              id='font-finder-hint'
              type='text'
              value={hint}
              onChange={e => setHint(e.target.value)}
              placeholder='e.g. Old English tattoo, 1920s serif, typewriter...'
              className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-3 py-2 text-sm text-ink dark:bg-gray-800 dark:text-gray-100'
            />
          </div>

          <div className='flex flex-wrap gap-1.5'>
            {SAMPLE_CLUES.map(item => (
              <button
                key={item.label}
                type='button'
                onClick={() => {
                  setHint(item.hint)
                  runIdentify(item.hint)
                }}
                className='rounded-full border border-brass/30 bg-parchment/50 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-brass dark:bg-gray-800 dark:text-gray-200'
              >
                Try: {item.label}
              </button>
            ))}
          </div>

          <button
            type='button'
            disabled={loading}
            onClick={() => runIdentify()}
            className='flex w-full items-center justify-center gap-2 rounded-xl bg-brass px-5 py-3 text-sm font-semibold text-white hover:bg-brass/90 disabled:opacity-50'
          >
            <Search className='h-4 w-4' />
            {loading ? 'Analyzing Letterforms...' : 'Identify Font & Free Alternatives'}
          </button>
        </div>

        <div className='space-y-4 md:col-span-7'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-sm font-semibold text-ink dark:text-gray-100'>Closest Open-Source Matches</p>
            <input
              type='text'
              value={sampleText}
              onChange={e => setSampleText(e.target.value)}
              aria-label='Live preview phrase for matched fonts'
              placeholder='Type words to compare...'
              className='rounded-md border border-brass/30 bg-parchment/30 px-2.5 py-1 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
            />
          </div>

          {summary && (
            <p className='rounded-lg border border-brass/25 bg-parchment/50 p-3 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300'>
              {summary}
            </p>
          )}

          {matches.length === 0 ? (
            <div className='rounded-xl border border-dashed border-brass/30 p-8 text-center text-sm text-gray-500'>
              Upload an image or click one of the style presets on the left to match against OldFont’s free commercial-ready font catalog.
            </div>
          ) : (
            <div className='space-y-3'>
              {matches.map(match => {
                const fontDef = fontOptions.find(f => f.id === match.fontId)
                return (
                  <div
                    key={match.fontId}
                    className='rounded-xl border border-brass/25 bg-parchment/25 p-4 dark:bg-gray-800/70'
                  >
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <div>
                        <span className='font-semibold text-ink dark:text-gray-100'>{match.name}</span>
                        <span className='ml-2 rounded-full bg-brass/15 px-2 py-0.5 text-[11px] font-medium text-brass'>
                          {match.confidence}% match · {match.era}
                        </span>
                      </div>
                      <div className='flex gap-2 text-xs font-semibold'>
                        <Link
                          href={`/ai-font-generator?font=${encodeURIComponent(match.fontId)}`}
                          className='rounded-md bg-brass px-2.5 py-1 text-white hover:bg-brass/90'
                        >
                          Style in AI Studio
                        </Link>
                        <Link
                          href='/free-old-fonts-download'
                          className='rounded-md border border-brass/40 px-2.5 py-1 text-ink dark:text-gray-200'
                        >
                          Download TTF
                        </Link>
                      </div>
                    </div>
                    <p
                      className='mt-2 rounded-md bg-white px-3 py-2 text-2xl text-ink'
                      style={{ fontFamily: fontDef?.fontFamily || 'serif', backgroundColor: '#ffffff', color: '#1f2937' }}
                    >
                      {sampleText || match.name}
                    </p>
                    <p className='mt-2 text-xs text-gray-600 dark:text-gray-300'>{match.reason}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
