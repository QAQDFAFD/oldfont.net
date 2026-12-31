'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import { ArrowUpRight, Check, Pause, Play, Sparkles } from 'lucide-react'
import type { Route } from 'next'

type WalkthroughStep = {
  num: string
  title: string
  shortLabel: string
  summary: string
  ctaLabel: string
  ctaHref: Route
  metric: string
}

const STEPS: WalkthroughStep[] = [
  {
    num: '01',
    title: 'Type Once, Copy Anywhere',
    shortLabel: 'Unicode Text Copy & Paste',
    summary:
      'Enter any name or quote once to convert across 18 historical Unicode alphabets — Fraktur, Bold Gothic, Copperplate Script, and Typewriter — ready for Instagram, TikTok, and Discord bios.',
    ctaLabel: 'Open Old English Copy Tool',
    ctaHref: '/old-english-font-generator',
    metric: 'Free · 18 Styles · Instant Clipboard'
  },
  {
    num: '02',
    title: 'Gemini 3D Material Lettering',
    shortLabel: 'AI Copywriter + 3D Material Shader',
    summary:
      'Render glyph-locked 24K gold foil, carved oak, liquid chrome, gothic silver, or wax-seal lettering from a deterministic glyph reference—with transparent PNG cutouts and matching outlined SVG.',
    ctaLabel: 'Try AI Text Effects',
    ctaHref: '/ai-font-generator',
    metric: '100% Exact Spelling · Gemini Image AI'
  },
  {
    num: '03',
    title: 'Try Tattoos on Skin & Flip Stencil',
    shortLabel: 'Tattoo Skin Mockup & Stencil',
    summary:
      'Preview fine-line script, Old English, or Roman numeral dates blended over forearm skin tones — then export a mirror-flipped thermal transfer SVG for your tattoo artist.',
    ctaLabel: 'Open Tattoo Lettering Studio',
    ctaHref: '/tattoo-font-generator',
    metric: 'Skin Try-On · Mirrored Transfer SVG'
  },
  {
    num: '04',
    title: 'Export Print-Ready SVG, 4K PNG & TTF',
    shortLabel: 'Vector Outlines & Commercial Proof',
    summary:
      'Convert authentic historical typefaces into curved badges, outlined Vector SVGs for Cricut & Etsy merch, 4K transparent PNGs, or download 24 verified SIL Open Font TTF files.',
    ctaLabel: 'Open Full Vector Studio',
    ctaHref: '/old-font-generator',
    metric: '50+ Webfonts · 24 Direct TTFs'
  }
]

const TYPING_PHRASE = 'Blackstone Brew 1889'

export default function HomepageWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [typedCount, setTypedCount] = useState(TYPING_PHRASE.length)

  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setActiveIndex(prev => (prev + 1) % STEPS.length)
    }, 4800)
    return () => window.clearInterval(timer)
  }, [isPlaying])

  useEffect(() => {
    if (activeIndex !== 0) {
      setTypedCount(TYPING_PHRASE.length)
      return
    }
    setTypedCount(4)
    const typer = window.setInterval(() => {
      setTypedCount(prev => (prev < TYPING_PHRASE.length ? prev + 1 : prev))
    }, 75)
    return () => window.clearInterval(typer)
  }, [activeIndex])

  const currentStep = STEPS[activeIndex]
  const liveTyped = TYPING_PHRASE.slice(0, typedCount)

  return (
    <section
      aria-labelledby='how-it-works-heading'
      className='overflow-hidden rounded-2xl border border-line bg-white shadow-soft dark:border-line-dark dark:bg-paper-dark'
    >
      {/* Top Archival Specimen Header */}
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7 dark:border-line-dark'>
        <div className='space-y-0.5'>
          <p className='font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-brass'>
            Workflow Guide · 4 Studio Modes
          </p>
          <h2 id='how-it-works-heading' className='font-display text-2xl font-semibold text-ink dark:text-ink-dark'>
            How OldFont Studio Works
          </h2>
        </div>

        <button
          type='button'
          onClick={() => setIsPlaying(prev => !prev)}
          className='inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-parchment px-3 py-1.5 font-mono text-[11px] font-medium text-ink transition hover:border-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
        >
          {isPlaying ? <Pause className='h-3 w-3' /> : <Play className='h-3 w-3' />}
          <span>{isPlaying ? 'Auto-tour' : 'Paused'}</span>
        </button>
      </div>

      <div className='grid lg:grid-cols-12'>
        {/* Left Navigation Rail */}
        <div
          onMouseEnter={() => setIsPlaying(false)}
          onMouseLeave={() => setIsPlaying(true)}
          className='divide-y divide-line border-b border-line lg:col-span-5 lg:border-b-0 lg:border-r dark:divide-line-dark dark:border-line-dark'
        >
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={step.num}
                type='button'
                onClick={() => {
                  setActiveIndex(idx)
                  setIsPlaying(false)
                }}
                aria-current={isActive ? 'step' : undefined}
                className={clsx(
                  'relative flex w-full flex-col gap-1.5 px-5 py-4 text-left transition-colors sm:px-6',
                  isActive
                    ? 'bg-parchment/90 dark:bg-[#1c1b18]'
                    : 'bg-white hover:bg-parchment/50 dark:bg-paper-dark dark:hover:bg-[#181715]'
                )}
              >
                <div className='flex items-center justify-between gap-2'>
                  <div className='flex items-center gap-2.5'>
                    <span
                      className={clsx(
                        'font-mono text-xs font-semibold',
                        isActive ? 'text-brass' : 'text-muted dark:text-muted-dark'
                      )}
                    >
                      {step.num}
                    </span>
                    <span className='text-sm font-semibold text-ink dark:text-ink-dark'>
                      {step.title}
                    </span>
                  </div>
                  <span className='font-mono text-[10px] text-muted dark:text-muted-dark'>
                    {isActive ? 'Active' : ''}
                  </span>
                </div>

                {isActive && (
                  <p className='animate-fade-up pl-6 text-xs leading-relaxed text-muted dark:text-muted-dark'>
                    {step.summary}
                  </p>
                )}

                {isActive && isPlaying && (
                  <span
                    key={`${step.num}-bar`}
                    className='animate-specimen-progress absolute bottom-0 left-0 right-0 h-[2px] bg-brass'
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Right Live Visual Proof Stage */}
        <div className='flex flex-col justify-between bg-[#faf8f4] p-5 sm:p-7 lg:col-span-7 dark:bg-[#141312]'>
          <div className='flex items-center justify-between text-xs'>
            <span className='font-mono text-[11px] uppercase tracking-[0.14em] text-muted dark:text-muted-dark'>
              Plate {currentStep.num} · {currentStep.shortLabel}
            </span>
            <span className='rounded-full border border-line bg-white px-2.5 py-0.5 font-mono text-[10px] text-muted dark:border-line-dark dark:bg-paper-dark dark:text-muted-dark'>
              {currentStep.metric}
            </span>
          </div>

          <div
            key={currentStep.num}
            className='animate-fade-up my-5 flex min-h-[270px] items-center justify-center rounded-xl border border-line bg-white p-5 shadow-sm dark:border-line-dark dark:bg-paper-dark'
          >
            {activeIndex === 0 && (
              <div className='w-full max-w-md space-y-3'>
                <div className='flex items-center justify-between rounded-lg border border-line-strong bg-parchment px-3.5 py-2.5 dark:border-line-dark dark:bg-[#1c1b18]'>
                  <span className='text-sm font-medium text-ink dark:text-ink-dark'>
                    {liveTyped}
                    <span className='animate-caret ml-0.5 inline-block h-4 w-[1.5px] bg-brass align-middle' />
                  </span>
                  <span className='font-mono text-[10px] uppercase text-muted'>Live input</span>
                </div>

                <div className='space-y-2'>
                  {[
                    { style: 'Old English', output: '𝔅𝔩𝔞𝔠𝔨𝔰𝔱𝔬𝔫𝔢 𝔅𝔯𝔢𝔴 1889', copied: true },
                    { style: 'Cursive Script', output: 'ℬ𝓁𝒶𝒸𝓀𝓈𝓉ℴ𝓃ℯ ℬ𝓇ℯ𝓌 1889', copied: false },
                    { style: 'Typewriter', output: '𝙱𝚕𝚊𝚌𝚔𝚜𝚝𝚘𝚗𝚎 𝙱𝚛𝚎𝚠 𝟷𝟾𝟾𝟿', copied: false }
                  ].map(row => (
                    <div
                      key={row.style}
                      className='flex items-center justify-between gap-2 rounded-lg border border-line bg-[#faf8f4] px-3 py-2 dark:border-line-dark dark:bg-[#1c1b18]'
                    >
                      <div className='min-w-0'>
                        <p className='font-mono text-[10px] uppercase tracking-wider text-muted dark:text-muted-dark'>
                          {row.style}
                        </p>
                        <p className='truncate text-base text-ink dark:text-ink-dark'>{row.output}</p>
                      </div>
                      <span
                        className={clsx(
                          'inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold',
                          row.copied
                            ? 'bg-ink text-[#FAF8F4] dark:bg-[#f3f0ea] dark:text-[#151412]'
                            : 'border border-line-strong bg-white text-ink dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
                        )}
                      >
                        {row.copied && <Check className='h-3 w-3 text-brass' />}
                        {row.copied ? 'Copied' : 'Copy'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeIndex === 1 && (
              <div className='w-full max-w-md space-y-3'>
                <div className='flex items-center justify-between gap-2 rounded-lg border border-line bg-parchment px-3 py-2 text-xs dark:border-line-dark dark:bg-[#1c1b18]'>
                  <span className='flex items-center gap-1.5 font-medium text-muted dark:text-muted-dark'>
                    <Sparkles className='h-3.5 w-3.5 text-brass' /> DeepSeek Era Rewriter
                  </span>
                  <span className='font-mono text-[11px] text-ink dark:text-ink-dark'>
                    “Old Brewery Today” →
                  </span>
                </div>

                <div className='relative overflow-hidden rounded-xl border border-stone-800 bg-[#151412] px-6 py-9 text-center shadow-inner'>
                  <div className='animate-foil-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent' />
                  <p className='font-mono text-[10px] uppercase tracking-[0.22em] text-amber-200/70'>
                    24K Embossed Foil Shader · Exact Glyphs
                  </p>
                  <p className='font-blackletter mt-3 bg-gradient-to-b from-[#fff5cf] via-[#d7aa54] to-[#7c5616] bg-clip-text text-3xl text-transparent sm:text-4xl'>
                    Ye Ancient Brewhouse
                  </p>
                  <p className='mt-2 font-mono text-[10px] text-stone-400'>
                    0 spelling errors · 4K Transparent PNG Ready
                  </p>
                </div>
              </div>
            )}

            {activeIndex === 2 && (
              <div className='w-full max-w-md space-y-3'>
                <div className='relative h-44 overflow-hidden rounded-xl border border-line-strong bg-[#e6baa0] shadow-inner dark:border-line-dark'>
                  {/* Base layer: Settled Skin Mockup */}
                  <div className='flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#efd0ba] via-[#dfaf92] to-[#c78f71] px-4 text-center'>
                    <span className='font-mono text-[10px] uppercase tracking-[0.18em] text-[#4e2d1d]/75'>
                      Inner Forearm Skin Preview
                    </span>
                    <p
                      className='font-blackletter mt-2 -rotate-2 text-4xl text-[#1c2326]/85'
                      style={{ textShadow: '0 1px 2px rgba(20,35,42,0.22)' }}
                    >
                      Memento Mori
                    </p>
                  </div>

                  {/* Animated Sweeping Curtain: Mirror-Flipped Thermal Transfer Stencil */}
                  <div className='animate-scan-reveal absolute inset-0 flex flex-col items-center justify-center border-r-2 border-brass bg-white px-4 text-center'>
                    <span className='font-mono text-[10px] uppercase tracking-[0.18em] text-brass'>
                      Thermal Transfer Stencil (Mirrored)
                    </span>
                    <p
                      className='font-blackletter mt-2 rotate-2 text-4xl text-black'
                      style={{ transform: 'scaleX(-1) rotate(-2deg)' }}
                    >
                      Memento Mori
                    </p>
                  </div>
                </div>
                <p className='text-center font-mono text-[11px] text-muted dark:text-muted-dark'>
                  Live skin settling blend ↔ Mirrored artist stencil lines (MMXXVI supported)
                </p>
              </div>
            )}

            {activeIndex === 3 && (
              <div className='w-full max-w-md space-y-3'>
                <div
                  className='relative rounded-xl border border-line-strong bg-white p-6 text-center dark:border-line-dark dark:bg-[#181715]'
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(21,20,18,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(21,20,18,0.04) 1px, transparent 1px)',
                    backgroundSize: '18px 18px'
                  }}
                >
                  {/* Registration corner marks */}
                  <span className='absolute left-2.5 top-2.5 h-3 w-3 border-l-2 border-t-2 border-brass' />
                  <span className='absolute right-2.5 top-2.5 h-3 w-3 border-r-2 border-t-2 border-brass' />
                  <span className='absolute bottom-2.5 left-2.5 h-3 w-3 border-b-2 border-l-2 border-brass' />
                  <span className='absolute bottom-2.5 right-2.5 h-3 w-3 border-b-2 border-r-2 border-brass' />

                  <p className='font-mono text-[10px] uppercase tracking-[0.2em] text-muted'>
                    Outlined Vector SVG Paths
                  </p>
                  <p className='font-cinzel mt-2 text-3xl font-semibold tracking-wider text-ink dark:text-ink-dark'>
                    BLACKSTONE
                  </p>
                  <p className='font-typewriter mt-1 text-xs uppercase tracking-[0.28em] text-muted'>
                    ROASTERS · EST. 1924
                  </p>
                </div>

                <div className='flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-muted dark:text-muted-dark'>
                  <span className='rounded border border-line bg-parchment px-2 py-1 dark:border-line-dark dark:bg-[#1c1b18]'>
                    &lt;path d=&quot;M...&quot; /&gt; Vector SVG
                  </span>
                  <span className='rounded border border-line bg-parchment px-2 py-1 dark:border-line-dark dark:bg-[#1c1b18]'>
                    4K Alpha PNG
                  </span>
                  <span className='rounded border border-line bg-parchment px-2 py-1 dark:border-line-dark dark:bg-[#1c1b18]'>
                    24 SIL OFL .TTF
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className='flex flex-wrap items-center justify-between gap-3'>
            <span className='text-xs text-muted dark:text-muted-dark'>
              Works directly in your browser — no font software needed.
            </span>
            <Link
              href={currentStep.ctaHref}
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412] dark:hover:bg-white'
            >
              <span>{currentStep.ctaLabel}</span>
              <ArrowUpRight className='h-3.5 w-3.5' />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
