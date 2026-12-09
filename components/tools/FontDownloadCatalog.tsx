'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Download, Sparkles } from 'lucide-react'
import FontDownloadLink from './FontDownloadLink'
import {
  DOWNLOADABLE_FONTS,
  type DownloadableFontEntry,
  type DownloadFontCategory
} from '@/lib/downloadable-fonts'
import { studioFontVariables } from '@/lib/fonts'

const CATEGORY_TABS: { id: DownloadFontCategory; label: string }[] = [
  { id: 'all', label: 'All Fonts (24)' },
  { id: 'old-english', label: 'Old English' },
  { id: 'gothic', label: 'Gothic' },
  { id: 'vintage-serif', label: 'Vintage Serif' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'western', label: 'Western' },
  { id: 'calligraphy', label: 'Calligraphy' },
  { id: 'retro-pixel', label: '90s Pixel' }
]

function FontSpecimenCard({
  font,
  previewText,
  previewSize,
  forceLive
}: {
  font: DownloadableFontEntry
  previewText: string
  previewSize: number
  forceLive: boolean
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [liveFontActive, setLiveFontActive] = useState(false)

  useEffect(() => {
    if (liveFontActive) return
    if (forceLive) {
      setLiveFontActive(true)
      return
    }
    const node = cardRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setLiveFontActive(true)
          observer.disconnect()
        }
      },
      { rootMargin: '120px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [forceLive, liveFontActive])

  const aiHash = `font=${encodeURIComponent(font.fontId)}&text=${encodeURIComponent(previewText.slice(0, 50))}`

  return (
    <article
      ref={cardRef}
      className='rounded-2xl border border-brass/30 bg-white p-5 shadow-soft transition hover:border-brass/60 dark:bg-gray-900 sm:p-6'
    >
      <div className='flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'>
        <div className='flex-1 space-y-2.5'>
          <div className='flex flex-wrap items-center gap-2.5'>
            <h3 className='text-xl font-semibold text-ink dark:text-gray-100'>{font.name}</h3>
            <span className='rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
              {font.styleLabel}
            </span>
            <span className='rounded-full bg-parchment px-2.5 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300'>
              {font.era}
            </span>
            {font.commercialAllowed && (
              <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'>
                <CheckCircle2 className='h-3.5 w-3.5' /> Commercial OK ({font.license})
              </span>
            )}
          </div>

          <p className='text-sm text-gray-700 dark:text-gray-300'>{font.description}</p>

          <div
            onClick={() => setLiveFontActive(true)}
            className='flex min-h-[72px] items-center overflow-x-auto rounded-xl border border-brass/20 px-4 py-4'
            style={{
              fontFamily: liveFontActive ? font.fontFamily : 'Georgia, serif',
              fontSize: `${previewSize}px`,
              lineHeight: 1.25,
              backgroundColor: '#f7f4eb',
              color: '#1f2937'
            }}
          >
            {previewText.trim() || font.name}
          </div>

          <p className='text-xs text-gray-500'>
            Format: {font.fileFormat} · File size: {font.fileSize} · License: {font.license}
          </p>
        </div>

        <div className='flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col'>
          {font.fileName && (
            <FontDownloadLink
              href={`/fonts/${font.fileName}`}
              download={font.fileName}
              fontId={font.id}
              source='ttf'
              className='inline-flex items-center justify-center gap-2 rounded-xl bg-brass px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-brass/90'
            >
              <Download className='h-4 w-4' />
              Download TTF ({font.fileSize})
            </FontDownloadLink>
          )}

          <Link
            href={{ pathname: '/ai-font-generator', hash: aiHash }}
            className='inline-flex items-center justify-center gap-1.5 rounded-xl border border-brass/40 bg-parchment/60 px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-brass/15 dark:bg-gray-800 dark:text-gray-100'
          >
            <Sparkles className='h-3.5 w-3.5 text-brass' /> Style in AI Studio
          </Link>

          {font.googleUrl && (
            <FontDownloadLink
              href={font.googleUrl}
              target='_blank'
              rel='noopener noreferrer'
              fontId={font.id}
              source='google_fonts'
              className='text-center text-xs font-medium text-gray-600 underline underline-offset-4 hover:text-brass dark:text-gray-400'
            >
              View specimen on Google Fonts ↗
            </FontDownloadLink>
          )}
        </div>
      </div>
    </article>
  )
}

export default function FontDownloadCatalog() {
  const [previewText, setPreviewText] = useState('Old English & Vintage 1924')
  const [previewSize, setPreviewSize] = useState(34)
  const [category, setCategory] = useState<DownloadFontCategory>('all')
  const [commercialOnly, setCommercialOnly] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  const filtered = useMemo(() => {
    return DOWNLOADABLE_FONTS.filter(font => {
      if (category !== 'all' && font.category !== category) return false
      if (commercialOnly && !font.commercialAllowed) return false
      return true
    })
  }, [category, commercialOnly])

  return (
    <div className={`space-y-6 ${studioFontVariables ?? ''}`}>
      {/* Global Live Preview Toolbar */}
      <div className='sticky top-16 z-20 rounded-2xl border border-brass/35 bg-parchment/95 p-4 shadow-soft backdrop-blur dark:bg-gray-900/95'>
        <div className='grid gap-3 md:grid-cols-12 md:items-center'>
          <div className='md:col-span-6'>
            <label htmlFor='global-font-preview-input' className='block text-xs font-semibold uppercase tracking-wide text-brass'>
              Live Preview Across All {DOWNLOADABLE_FONTS.length} Downloadable TTF Fonts
            </label>
            <input
              id='global-font-preview-input'
              type='text'
              value={previewText}
              onChange={e => {
                setHasInteracted(true)
                setPreviewText(e.target.value)
              }}
              placeholder='Type your brand, tattoo, or invitation text...'
              className='mt-1 w-full rounded-lg border border-brass/35 bg-white px-3 py-2 text-base text-ink outline-none focus:border-brass dark:bg-gray-800 dark:text-gray-100'
            />
          </div>
          <div className='md:col-span-3'>
            <label htmlFor='global-font-preview-size' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
              Preview Size: {previewSize}px
            </label>
            <input
              id='global-font-preview-size'
              type='range'
              min={20}
              max={64}
              value={previewSize}
              onChange={e => setPreviewSize(Number(e.target.value))}
              className='mt-2 w-full accent-brass'
            />
          </div>
          <div className='flex items-center md:col-span-3 md:justify-end'>
            <label className='flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink dark:text-gray-200'>
              <input
                type='checkbox'
                checked={commercialOnly}
                onChange={e => setCommercialOnly(e.target.checked)}
                className='h-4 w-4 accent-brass'
              />
              Commercial-Free Only (OFL/Apache)
            </label>
          </div>
        </div>

        <div className='mt-3 flex flex-wrap gap-1.5'>
          {CATEGORY_TABS.map(tab => (
            <button
              key={tab.id}
              type='button'
              onClick={() => setCategory(tab.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === tab.id
                  ? 'bg-brass text-white'
                  : 'border border-brass/30 bg-white text-ink hover:border-brass dark:bg-gray-800 dark:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font Cards (live web fonts load lazily on viewport visibility or user input) */}
      <div className='grid gap-5'>
        {filtered.map(font => (
          <FontSpecimenCard
            key={font.id}
            font={font}
            previewText={previewText}
            previewSize={previewSize}
            forceLive={hasInteracted && category !== 'all'}
          />
        ))}
      </div>
    </div>
  )
}
