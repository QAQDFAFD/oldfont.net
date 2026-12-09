'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'

type SpecimenPreset = {
  id: string
  sample: string
  era: string
  fontClass: string
}

const SPECIMENS: SpecimenPreset[] = [
  { id: 'old-english', sample: 'Old English', era: 'Fraktur · 1517', fontClass: 'font-unifraktur' },
  { id: 'memento-mori', sample: 'Memento Mori', era: 'Fine-Line Tattoo', fontClass: 'font-blackletter' },
  { id: 'blackstone', sample: 'Blackstone Co.', era: 'Heritage Serif', fontClass: 'font-cinzel' },
  { id: 'frontier', sample: 'EST. 1889', era: 'Woodblock Press', fontClass: 'font-rye' },
  { id: 'dispatch', sample: 'Special Dispatch', era: '1940s Typewriter', fontClass: 'font-typewriter' }
]

export default function LiveSpecimenStrip({
  activeText,
  onSelectSample
}: {
  activeText: string
  onSelectSample: (sample: string) => void
}) {
  const [pulseIndex, setPulseIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (
      paused ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setPulseIndex(prev => (prev + 1) % SPECIMENS.length)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className='flex flex-wrap items-center justify-center gap-2'
      aria-label='Try a sample historical phrase'
    >
      <span className='mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted dark:text-muted-dark'>
        Try sample:
      </span>
      {SPECIMENS.map((item, idx) => {
        const isMatched = activeText.trim().toLowerCase() === item.sample.toLowerCase()
        const isPulsed = !paused && idx === pulseIndex
        return (
          <button
            key={item.id}
            type='button'
            onClick={() => {
              setPulseIndex(idx)
              onSelectSample(item.sample)
            }}
            className={clsx(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-all',
              isMatched
                ? 'border-ink bg-ink text-[#FAF8F4] shadow-sm dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                : isPulsed
                  ? 'border-brass/60 bg-white text-ink shadow-sm dark:bg-paper-dark dark:text-ink-dark'
                  : 'border-line bg-white/80 text-ink hover:border-ink/50 dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
            )}
          >
            <span className={clsx('text-sm leading-none', item.fontClass)}>{item.sample}</span>
            <span
              className={clsx(
                'hidden font-mono text-[10px] sm:inline',
                isMatched ? 'text-[#FAF8F4]/75 dark:text-[#151412]/70' : 'text-muted dark:text-muted-dark'
              )}
            >
              {item.era}
            </span>
          </button>
        )
      })}
    </div>
  )
}
