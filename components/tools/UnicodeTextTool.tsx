'use client'

import clsx from 'clsx'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import { trackFontEvent } from '@/lib/analytics'
import {
  MAX_UNICODE_TEXT_LENGTH,
  toUnicodeFont,
  UNICODE_ORNAMENTS,
  unicodeFontStyles,
  type UnicodeFontStyle,
  type UnicodeStyleCategory
} from '@/lib/unicode-fonts'

type UnicodeTextToolProps = {
  heading?: string
  description?: string
  defaultText?: string
  styles?: UnicodeFontStyle[]
  compact?: boolean
  sharedText?: { value: string; onChange: (text: string) => void }
  showCategoryFilter?: boolean
}

const CATEGORY_LABELS: { id: UnicodeStyleCategory; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: 'gothic', label: 'Old English' },
  { id: 'script', label: 'Script' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'retro', label: 'Retro' },
  { id: 'ornate', label: 'Ornate' }
]

export default function UnicodeTextTool({
  heading = 'Copy & paste old font text',
  description = 'Type once, compare vintage styles, and copy your favorite. No font installation needed.',
  defaultText = 'Old English',
  styles,
  compact = false,
  sharedText,
  showCategoryFilter = false
}: UnicodeTextToolProps) {
  const inputId = useId()
  const [localText, setLocalText] = useState(defaultText)
  const text = sharedText?.value ?? localText
  const setText = sharedText?.onChange ?? setLocalText
  const [pending, setPending] = useState(false)
  const [showAllCompact, setShowAllCompact] = useState(false)
  const [category, setCategory] = useState<UnicodeStyleCategory>('all')
  const [feedback, setFeedback] = useState<{ message: string; input: string; copiedStyle?: UnicodeFontStyle } | null>(null)
  const revision = useRef(0)

  useEffect(() => {
    revision.current += 1
    setFeedback(null)
  }, [text])

  const results = useMemo(() => {
    let visibleStyles = styles
      ? styles.flatMap(id => unicodeFontStyles.filter(style => style.id === id))
      : unicodeFontStyles

    if (compact && !styles && !showAllCompact) {
      visibleStyles = visibleStyles.filter(style => style.core)
    } else if (category !== 'all') {
      visibleStyles = visibleStyles.filter(style => style.category === category)
    }

    return visibleStyles.map(style => ({ ...style, text: toUnicodeFont(text, style.id) }))
  }, [category, compact, showAllCompact, styles, text])

  const handleCopy = useCallback(async (value: string, label: string, style: UnicodeFontStyle) => {
    const currentRevision = revision.current
    setPending(true)
    setFeedback(null)
    try {
      await navigator.clipboard.writeText(value)
      trackFontEvent('copy_text_success', style, 'unicode')
      if (currentRevision === revision.current) {
        setFeedback({ message: `${label} copied. Paste it into your app.`, input: text, copiedStyle: style })
      }
    } catch (error) {
      console.error('Failed to copy Unicode text:', error)
      if (currentRevision === revision.current) {
        setFeedback({ message: 'Copy was blocked. Select the result and copy it manually.', input: text })
        const result = document.getElementById(`${inputId}-${style}`) as HTMLTextAreaElement | null
        result?.focus()
        result?.select()
      }
    } finally {
      setPending(false)
    }
  }, [inputId, text])

  const appendOrnament = (symbol: string) => {
    if (symbol === '꧁ ꧂') {
      setText(`꧁ ${text.trim() || 'OldFont'} ꧂`)
      return
    }
    setText(text ? `${text} ${symbol}` : symbol)
  }

  const currentFeedback = feedback?.input === text ? feedback : null

  return (
    <section
      className={clsx(
        'rounded-2xl border border-line bg-white p-4 text-ink shadow-soft sm:p-6 dark:border-line-dark dark:bg-paper-dark',
        compact ? 'space-y-3.5' : 'space-y-5'
      )}
      aria-labelledby={`${inputId}-heading`}
    >
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h2 id={`${inputId}-heading`} className='font-display text-xl font-semibold tracking-tight'>
            {heading}
          </h2>
          <p className='mt-0.5 text-sm text-muted dark:text-muted-dark'>{description}</p>
        </div>
        {(showCategoryFilter || showAllCompact) && (
          <div className='flex flex-wrap gap-1.5'>
            {CATEGORY_LABELS.map(item => (
              <button
                key={item.id}
                type='button'
                onClick={() => setCategory(item.id)}
                className={clsx(
                  'rounded-full px-3 py-1 text-xs font-medium transition',
                  category === item.id
                    ? 'bg-ink text-[#FAF8F4] dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'border border-line-strong bg-parchment text-ink hover:border-ink dark:border-line-dark dark:bg-[#1c1b18]'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className='space-y-2'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <label htmlFor={inputId} className='block font-mono text-xs font-semibold uppercase tracking-wider text-muted dark:text-muted-dark'>
            Your text
          </label>
          <div className='flex flex-wrap items-center gap-1'>
            <span className='text-[11px] text-muted'>Ornaments:</span>
            {UNICODE_ORNAMENTS.map(symbol => (
              <button
                key={symbol}
                type='button'
                onClick={() => appendOrnament(symbol)}
                title={`Add ${symbol}`}
                className='rounded-md border border-line bg-parchment px-2 py-0.5 text-xs transition hover:border-ink dark:border-line-dark dark:bg-[#1c1b18]'
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          id={inputId}
          value={text}
          rows={compact ? 1 : 2}
          maxLength={MAX_UNICODE_TEXT_LENGTH}
          className='text-base'
          onChange={event => setText(event.target.value)}
          aria-describedby={`${inputId}-help`}
        />
      </div>

      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {results.map(result => {
          const isCopied = currentFeedback?.copiedStyle === result.id
          return (
            <div
              key={result.id}
              className={clsx(
                'min-w-0 rounded-xl border p-3 transition-all duration-200',
                isCopied
                  ? 'border-brass bg-white shadow-sm dark:border-brass dark:bg-paper-dark'
                  : 'border-line bg-parchment/70 hover:border-line-strong dark:border-line-dark dark:bg-[#1c1b18]',
                compact ? 'grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2.5 gap-y-1.5' : 'space-y-3'
              )}
            >
              <label htmlFor={`${inputId}-${result.id}`} className={clsx('block text-xs font-semibold tracking-wide text-muted dark:text-muted-dark', compact && 'col-span-2')}>
                {result.label}
              </label>
              <textarea
                id={`${inputId}-${result.id}`}
                readOnly
                value={result.text}
                rows={compact ? 1 : 2}
                aria-label={`${result.label} result`}
                spellCheck={false}
                className={clsx(
                  'w-full rounded-lg border border-line bg-white text-ink focus-visible:outline-brass dark:border-line-dark dark:bg-paper-dark',
                  compact ? 'min-h-11 resize-none px-2.5 py-1.5 text-xl leading-8' : 'resize-y p-3 text-2xl leading-relaxed'
                )}
              />
              <Button
                type='button'
                className={clsx(
                  'min-h-11 active:scale-[0.97]',
                  isCopied && '!bg-brass !text-white',
                  compact ? 'min-w-[4.5rem] !px-2.5' : 'w-full'
                )}
                aria-label={isCopied ? `Copied! ${result.label}` : `Copy ${result.label}`}
                disabled={!text.trim() || pending}
                onClick={() => handleCopy(result.text, result.label, result.id)}
              >
                {isCopied ? (
                  <span className='animate-pop-check inline-block'>Copied!</span>
                ) : compact ? (
                  'Copy'
                ) : (
                  `Copy ${result.label}`
                )}
              </Button>
            </div>
          )
        })}
      </div>

      {compact && !styles && (
        <div className='flex flex-wrap items-center justify-between gap-2 pt-1 text-xs'>
          <button
            type='button'
            onClick={() => {
              setShowAllCompact(prev => !prev)
              setCategory('all')
            }}
            className='font-semibold text-brass underline underline-offset-4'
          >
            {showAllCompact ? 'Show core 6 styles ↑' : `Show all ${unicodeFontStyles.length} vintage & ornate styles ↓`}
          </button>
          <span className='text-gray-500'>Works in Instagram, TikTok, Discord, X &amp; gaming bios</span>
        </div>
      )}

      <p role='status' aria-live='polite' className={clsx('text-sm text-ink', currentFeedback ? 'min-h-5' : 'sr-only')}>
        {currentFeedback?.message}
      </p>
      <p id={`${inputId}-help`} className='text-xs leading-relaxed text-gray-600'>
        These are Unicode characters, not downloadable fonts. Only A–Z and a–z change (plus digits in Typewriter, Bold, and Double-Struck); other characters stay unchanged.
        Some apps may show missing symbols or limit usernames. For accessible names and important information, use plain text.
        Maximum {MAX_UNICODE_TEXT_LENGTH.toLocaleString('en-US')} characters.
      </p>
    </section>
  )
}
