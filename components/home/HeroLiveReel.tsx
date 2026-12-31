'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import { ArrowUpRight, Check, Pause, Play, Sparkles } from 'lucide-react'
import type { Route } from 'next'

type ReelScene = {
  id: string
  tab: string
  plate: string
  caption: string
  ctaLabel: string
  ctaHref: Route
}

const SCENES: ReelScene[] = [
  {
    id: 'unicode',
    tab: '01 Copy',
    plate: 'Instant Unicode Copy',
    caption: 'Paste 18 Old English & script alphabets straight into Instagram, TikTok, or Discord.',
    ctaLabel: 'Open Old English Copy',
    ctaHref: '/old-english-font-generator'
  },
  {
    id: 'ai',
    tab: '02 AI Foil',
    plate: 'Gemini AI + 24K Gold Foil',
    caption: 'Render glyph-locked 3D gold foil, liquid chrome, and carved oak lettering with zero spelling errors.',
    ctaLabel: 'Try AI Material Lettering (2 Free/Day)',
    ctaHref: '/ai-font-generator'
  },
  {
    id: 'tattoo',
    tab: '03 Tattoo',
    plate: 'Skin Try-On ↔ Thermal Stencil',
    caption: 'Try real skin AI tattoo try-on and export a 300DPI mirrored thermal stencil for your artist.',
    ctaLabel: 'Open Tattoo Studio',
    ctaHref: '/tattoo-font-generator'
  },
  {
    id: 'svg',
    tab: '04 Vector',
    plate: 'Outlined SVG & 4K Export',
    caption: 'Export path-outlined SVGs for Cricut & Illustrator, or download 24 free TTFs.',
    ctaLabel: 'Explore Vector Studio',
    ctaHref: '/old-font-generator'
  }
]

const LIVE_TYPING = 'Blackstone Brew'

export default function HeroLiveReel() {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const syncDesktop = () => setIsDesktop(desktopQuery.matches)
    syncDesktop()

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', syncDesktop)
      return () => desktopQuery.removeEventListener('change', syncDesktop)
    }
    desktopQuery.addListener(syncDesktop)
    return () => desktopQuery.removeListener(syncDesktop)
  }, [])

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setPlaying(false)
      return
    }
    if (!playing || !isDesktop) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setActive(prev => (prev + 1) % SCENES.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [playing, isDesktop])

  const scene = SCENES[active]
  const typedText = LIVE_TYPING

  return (
    <aside
      aria-label='Interactive OldFont Studio preview reel'
      onMouseEnter={() => setPlaying(false)}
      onMouseLeave={() => setPlaying(true)}
      className='relative overflow-hidden rounded-2xl border border-line-strong bg-white shadow-soft dark:border-line-dark dark:bg-paper-dark'
    >
      {/* Header tabs + auto-tour toggle */}
      <div className='flex flex-wrap items-center justify-between gap-2 border-b border-line bg-parchment/70 px-3.5 py-2.5 dark:border-line-dark dark:bg-[#1c1b18]'>
        <div className='flex flex-wrap items-center gap-1'>
          {SCENES.map((item, idx) => {
            const isSelected = idx === active
            return (
              <button
                key={item.id}
                type='button'
                onClick={() => {
                  setActive(idx)
                  setPlaying(false)
                }}
                className={clsx(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition',
                  isSelected
                    ? 'bg-ink text-[#FAF8F4] shadow-sm dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark'
                )}
              >
                {item.tab}
              </button>
            )
          })}
        </div>

        <button
          type='button'
          onClick={() => setPlaying(prev => !prev)}
          aria-label={playing ? 'Pause demo tour' : 'Play demo tour'}
          className='inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-muted transition hover:border-ink hover:text-ink dark:border-line-dark dark:bg-paper-dark dark:text-muted-dark'
        >
          {playing ? <Pause className='h-2.5 w-2.5' /> : <Play className='h-2.5 w-2.5' />}
          <span>{playing ? 'Live' : 'Paused'}</span>
        </button>
      </div>

      {/* Animated stage */}
      <div className='relative p-4 sm:p-5'>
        <div className='mb-2.5 flex items-center justify-between text-[11px]'>
          <span className='font-mono uppercase tracking-[0.14em] text-brass'>{scene.plate}</span>
          <span className='font-mono text-muted dark:text-muted-dark'>
            {active + 1} / {SCENES.length}
          </span>
        </div>

        <div
          key={scene.id}
          className='animate-fade-up flex min-h-[195px] items-center justify-center rounded-xl border border-line bg-[#faf8f4] p-4 dark:border-line-dark dark:bg-[#141312]'
        >
          {active === 0 && (
            <div className='w-full space-y-2.5'>
              <div className='flex items-center justify-between rounded-lg border border-line-strong bg-white px-3 py-2 dark:border-line-dark dark:bg-paper-dark'>
                <span className='text-sm font-medium text-ink dark:text-ink-dark'>
                  {typedText}
                  <span className='animate-caret ml-0.5 inline-block h-4 w-[1.5px] bg-brass align-middle' />
                </span>
                <span className='font-mono text-[10px] uppercase text-muted'>Input</span>
              </div>
              <div className='flex items-center justify-between rounded-lg border border-brass bg-white px-3 py-2 shadow-sm dark:bg-paper-dark'>
                <span className='truncate text-lg text-ink dark:text-ink-dark'>𝔅𝔩𝔞𝔠𝔨𝔰𝔱𝔬𝔫𝔢 𝔅𝔯𝔢𝔴</span>
                <span className='animate-pop-check inline-flex shrink-0 items-center gap-1 rounded bg-brass px-2 py-0.5 text-[10px] font-semibold text-white'>
                  <Check className='h-2.5 w-2.5' /> Copied
                </span>
              </div>
              <div className='flex items-center justify-between rounded-lg border border-line bg-white px-3 py-1.5 dark:border-line-dark dark:bg-paper-dark'>
                <span className='truncate text-base text-muted dark:text-muted-dark'>ℬ𝓁𝒶𝒸𝓀𝓈𝓉ℴ𝓃ℯ ℬ𝓇ℯ𝓌</span>
                <span className='font-mono text-[10px] text-muted'>Script</span>
              </div>
            </div>
          )}

          {active === 1 && (
            <div className='w-full space-y-2.5'>
              <div className='flex items-center justify-between rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] dark:border-line-dark dark:bg-paper-dark'>
                <span className='inline-flex items-center gap-1 font-medium text-muted dark:text-muted-dark'>
                  <Sparkles className='h-3 w-3 text-brass' /> DeepSeek Era Rewriter
                </span>
                <span className='font-mono text-ink dark:text-ink-dark'>“Old Brew” →</span>
              </div>
              <div className='relative overflow-hidden rounded-xl border border-stone-800 bg-[#151412] px-4 py-7 text-center'>
                <div className='animate-foil-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent' />
                <p className='font-mono text-[10px] uppercase tracking-[0.18em] text-amber-200/75'>
                  24K Foil · Glyph-Locked
                </p>
                <p className='font-blackletter mt-2 bg-gradient-to-b from-[#fff5cf] via-[#d7aa54] to-[#7c5616] bg-clip-text text-3xl text-transparent'>
                  Ye Ancient Brewhouse
                </p>
              </div>
            </div>
          )}

          {active === 2 && (
            <div className='relative h-[160px] w-full overflow-hidden rounded-xl border border-line-strong bg-[#e6baa0] dark:border-line-dark'>
              <div className='flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#efd0ba] via-[#dfaf92] to-[#c78f71] px-4 text-center'>
                <span className='font-mono text-[10px] uppercase tracking-[0.16em] text-[#4e2d1d]/75'>
                  Skin Preview · Settled Ink
                </span>
                <p className='font-blackletter mt-2 -rotate-2 text-3xl text-[#1c2326]/85 sm:text-4xl'>
                  Memento Mori
                </p>
              </div>
              <div className='animate-scan-reveal absolute inset-0 flex flex-col items-center justify-center border-r-2 border-brass bg-white px-4 text-center'>
                <span className='font-mono text-[10px] uppercase tracking-[0.16em] text-brass'>
                  Mirrored Thermal Stencil
                </span>
                <p
                  className='font-blackletter mt-2 text-3xl text-black sm:text-4xl'
                  style={{ transform: 'scaleX(-1) rotate(-2deg)' }}
                >
                  Memento Mori
                </p>
              </div>
            </div>
          )}

          {active === 3 && (
            <div
              className='relative w-full rounded-xl border border-line-strong bg-white px-4 py-7 text-center dark:border-line-dark dark:bg-paper-dark'
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(21,20,18,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(21,20,18,0.045) 1px, transparent 1px)',
                backgroundSize: '16px 16px'
              }}
            >
              <span className='absolute left-2.5 top-2.5 h-2.5 w-2.5 border-l-2 border-t-2 border-brass' />
              <span className='absolute right-2.5 top-2.5 h-2.5 w-2.5 border-r-2 border-t-2 border-brass' />
              <span className='absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b-2 border-l-2 border-brass' />
              <span className='absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b-2 border-r-2 border-brass' />

              <p className='font-mono text-[10px] uppercase tracking-[0.18em] text-muted'>
                Outlined SVG Curves · 4K Alpha
              </p>
              <p className='font-cinzel mt-2 text-2xl font-semibold tracking-wider text-ink sm:text-3xl dark:text-ink-dark'>
                BLACKSTONE
              </p>
              <p className='font-typewriter mt-1 text-[11px] uppercase tracking-[0.24em] text-muted'>
                ROASTERS · EST. 1924
              </p>
            </div>
          )}
        </div>

        {/* Footer caption + direct tool CTA */}
        <div className='mt-3 flex flex-wrap items-center justify-between gap-2.5'>
          <p className='max-w-sm text-xs leading-relaxed text-muted dark:text-muted-dark'>{scene.caption}</p>
          <Link
            href={scene.ctaHref}
            className='inline-flex shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            <span>{scene.ctaLabel}</span>
            <ArrowUpRight className='h-3.5 w-3.5' />
          </Link>
        </div>

        {playing && (
          <span
            key={`${scene.id}-bar`}
            className='animate-specimen-progress absolute bottom-0 left-0 right-0 h-[2px] bg-brass'
          />
        )}
      </div>
    </aside>
  )
}
