'use client'

import { useMemo, useRef, useState } from 'react'
import { Crown, Download, Sparkles } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { AI_CREDIT_COSTS } from '@/lib/billing'
import { fontOptions, studioFontVariables } from '@/lib/fonts'
import { downloadSvgFile, generateVectorSvgString, triggerDownload } from '@/lib/studio-export'
import { LOCAL_FONT_FILE_BY_ID, getNearestLocalFontId, type FrameMode } from '@/lib/studio-presets'

type BrandVibe = 'coffee' | 'tavern' | 'streetwear' | 'wedding' | 'western' | 'newspaper'

const VIBE_OPTIONS: { id: BrandVibe; label: string }[] = [
  { id: 'coffee', label: 'Heritage Roastery / Cafe' },
  { id: 'tavern', label: 'Craft Brewery / Tavern' },
  { id: 'streetwear', label: 'Gothic Streetwear Brand' },
  { id: 'wedding', label: 'Victorian Wedding Crest' },
  { id: 'western', label: 'Wild West Wanted Poster' },
  { id: 'newspaper', label: '1920s Vintage Newspaper' }
]

export default function VintageLogoComposer() {
  const { user, hasProExports, consumeCredits, openPaywall, openAuthModal, setServerQuotaRemaining } = useUser()
  const [brandName, setBrandName] = useState('IRONWOOD')
  const [subtitle, setSubtitle] = useState('SMALL-BATCH ROASTERY')
  const [year, setYear] = useState('EST. 1924')
  const [vibe, setVibe] = useState<BrandVibe>('coffee')
  const [fontId, setFontId] = useState('fell')
  const [bgColor, setBgColor] = useState('#f7f4eb')
  const [inkColor, setInkColor] = useState('#2f1f12')
  const [frame, setFrame] = useState<FrameMode>('stamp-circle')
  const [rationale, setRationale] = useState<string | null>(null)
  const [loadingConcept, setLoadingConcept] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  const selectedFont = useMemo(
    () => fontOptions.find(f => f.id === fontId) ?? fontOptions[6],
    [fontId]
  )

  const handleAiConcept = async () => {
    if (!brandName.trim()) return
    if (!consumeCredits(AI_CREDIT_COSTS.brandConcept, `brand_concept_${vibe}`)) return
    setLoadingConcept(true)
    try {
      const res = await fetch('/api/ai/brand-concept', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ brandName, vibe })
      })
      const data = (await res.json()) as {
        fontId?: string
        subtitle?: string
        year?: string
        bg?: string
        ink?: string
        frame?: FrameMode
        rationale?: string
        remainingToday?: number
        code?: string
        error?: string
      }
      if (typeof data.remainingToday === 'number') {
        setServerQuotaRemaining(data.remainingToday)
      }
      if (!res.ok) {
        if (res.status === 401) openAuthModal(data.error)
        else if (res.status === 429 && data.code === 'QUOTA_EXCEEDED') openPaywall('ai_credits')
        if (data.error) setRationale(data.error)
        return
      }
      if (data.fontId) setFontId(data.fontId)
      if (data.subtitle) setSubtitle(data.subtitle)
      if (data.year) setYear(data.year)
      if (data.bg) setBgColor(data.bg)
      if (data.ink) setInkColor(data.ink)
      if (data.frame) setFrame(data.frame)
      if (data.rationale) setRationale(data.rationale)
      trackFontEvent('ai_generate_success', vibe, 'brand_concept')
    } finally {
      setLoadingConcept(false)
    }
  }

  const handleExportPng = async (scale: 2 | 4) => {
    if (scale === 4 && !hasProExports) {
      openPaywall('export_4k')
      return
    }
    if (!previewRef.current) return
    const { toPng } = await import('html-to-image')
    await document.fonts.ready
    const dataUrl = await toPng(previewRef.current, {
      cacheBust: true,
      pixelRatio: scale,
      backgroundColor: bgColor
    })
    triggerDownload(dataUrl, `oldfont-logo-${brandName.toLowerCase().replace(/\s+/g, '-')}.png`)
    if (scale === 4) {
      trackFontEvent('export_4k_success', fontId, 'png_4k')
    } else {
      trackFontEvent('export_png_success', fontId, 'png')
    }
  }

  const handleExportSvg = async () => {
    if (!hasProExports) {
      openPaywall('export_svg')
      return
    }
    let fontForExport = selectedFont
    let localFile = LOCAL_FONT_FILE_BY_ID[fontForExport.id]
    if (!localFile) {
      const nearestId = getNearestLocalFontId(fontForExport.id)
      const nearestFont = fontOptions.find(font => font.id === nearestId)
      if (nearestFont && LOCAL_FONT_FILE_BY_ID[nearestFont.id]) {
        fontForExport = nearestFont
        localFile = LOCAL_FONT_FILE_BY_ID[nearestFont.id]
        setFontId(nearestFont.id)
        setRationale(
          `Switched to ${nearestFont.label} (local outline-able font) so the vector SVG exports as true <path> outlines instead of fake <text>.`
        )
      }
    }
    if (!localFile) {
      setRationale('True outlined vector SVG requires one of the 24 local .ttf fonts. Pick a local font and try again.')
      return
    }
    const { svg, outlined } = await generateVectorSvgString({
      text: `${brandName}\n${subtitle}\n${year}`,
      fontFamily: fontForExport.fontFamily,
      fontUrl: `/fonts/${localFile}`,
      fontSize: 48,
      letterSpacing: 2,
      lineHeight: 1.25,
      inkColor,
      backgroundColor: bgColor,
      transparent: false,
      padding: 40,
      curve: 'straight',
      frame,
      effect: 'flat'
    })
    if (!outlined) {
      setRationale('Could not read local font outlines for this export. Please try again with a locally hosted .ttf font.')
      return
    }
    downloadSvgFile(svg, `oldfont-badge-${brandName.toLowerCase().replace(/\s+/g, '-')}.svg`)
    trackFontEvent('export_svg_success', fontId, 'svg')
  }

  return (
    <section className={`rounded-2xl border border-brass/35 bg-white p-5 shadow-soft dark:bg-gray-900 sm:p-6 ${studioFontVariables ?? ''}`}>
      <div className='flex flex-wrap items-center justify-between gap-2 border-b border-brass/20 pb-4'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            Vintage Badge, Poster &amp; POD Logo Studio
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-gray-100 sm:text-2xl'>
            Create Vintage Logos, Stamps &amp; Wanted Posters
          </h2>
        </div>
        <span className='rounded-lg bg-parchment px-3 py-1.5 text-xs font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'>
          Credits: {user.credits}
        </span>
      </div>

      <div className='mt-5 grid gap-6 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <div>
            <label htmlFor='logo-brand' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
              Brand / Headline Name
            </label>
            <input
              id='logo-brand'
              type='text'
              value={brandName}
              onChange={e => setBrandName(e.target.value)}
              maxLength={40}
              className='mt-1 w-full rounded-lg border border-brass/35 bg-parchment/40 px-3 py-2 text-base font-semibold text-ink dark:bg-gray-800 dark:text-gray-100'
            />
          </div>

          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label htmlFor='logo-sub' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Tagline / Subtitle
              </label>
              <input
                id='logo-sub'
                type='text'
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                maxLength={50}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-3 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              />
            </div>
            <div>
              <label htmlFor='logo-year' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Est. Year / Stamp
              </label>
              <input
                id='logo-year'
                type='text'
                value={year}
                onChange={e => setYear(e.target.value)}
                maxLength={24}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-3 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              />
            </div>
          </div>

          <div className='rounded-xl border border-brass/30 bg-parchment/40 p-3 dark:bg-gray-800/70'>
            <p className='text-xs font-semibold text-ink dark:text-gray-100'>
              AI Brand Director ({AI_CREDIT_COSTS.brandConcept} Credit)
            </p>
            <div className='mt-2 flex flex-wrap gap-2'>
              <select
                value={vibe}
                onChange={e => setVibe(e.target.value as BrandVibe)}
                className='flex-1 rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-900 dark:text-gray-100'
              >
                {VIBE_OPTIONS.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                type='button'
                disabled={loadingConcept}
                onClick={handleAiConcept}
                className='inline-flex items-center gap-1.5 rounded-lg bg-brass px-3 py-2 text-xs font-semibold text-white hover:bg-brass/90'
              >
                <Sparkles className='h-3.5 w-3.5' />
                {loadingConcept ? 'Styling...' : 'Auto-Style'}
              </button>
            </div>
          </div>

          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label htmlFor='logo-font' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Display Font
              </label>
              <select
                id='logo-font'
                value={fontId}
                onChange={e => setFontId(e.target.value)}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                {fontOptions.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor='logo-frame' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Badge Frame
              </label>
              <select
                id='logo-frame'
                value={frame}
                onChange={e => setFrame(e.target.value as FrameMode)}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                <option value='stamp-circle'>Heritage Seal</option>
                <option value='vintage-flourish'>Vintage Flourish</option>
                <option value='gothic-border'>Gothic Crest</option>
                <option value='wanted-poster'>Wanted Broadside</option>
                <option value='none'>No Frame</option>
              </select>
            </div>
          </div>

          <div className='flex items-center gap-4 text-xs'>
            <label className='flex items-center gap-1.5'>
              <span>Paper:</span>
              <input type='color' value={bgColor} onChange={e => setBgColor(e.target.value)} className='h-7 w-9 rounded' />
            </label>
            <label className='flex items-center gap-1.5'>
              <span>Ink:</span>
              <input type='color' value={inkColor} onChange={e => setInkColor(e.target.value)} className='h-7 w-9 rounded' />
            </label>
          </div>
        </div>

        <div className='space-y-3 lg:col-span-7'>
          <div
            ref={previewRef}
            className='flex min-h-[320px] flex-col items-center justify-center rounded-xl p-10 text-center'
            style={{ backgroundColor: bgColor, color: inkColor }}
          >
            <div
              className={`flex flex-col items-center justify-center px-8 py-8 ${
                frame === 'stamp-circle'
                  ? 'h-64 w-64 rounded-full border-4 border-double border-current'
                  : frame === 'gothic-border'
                    ? 'w-full border-4 border-double border-current'
                    : frame === 'wanted-poster'
                      ? 'w-full border-4 border-current'
                      : frame === 'vintage-flourish'
                        ? 'w-full rounded-2xl border-2 border-current'
                        : 'w-full'
              }`}
            >
              <p className='text-[11px] font-semibold uppercase tracking-[0.28em] opacity-80'>{year}</p>
              <p
                className='my-3 text-4xl font-bold leading-tight sm:text-5xl'
                style={{ fontFamily: selectedFont.fontFamily }}
              >
                {brandName || 'OLD FONT'}
              </p>
              <div className='my-1 h-px w-24 bg-current opacity-40' />
              <p className='mt-2 text-xs font-semibold uppercase tracking-[0.22em] opacity-90'>{subtitle}</p>
            </div>
          </div>

          {rationale && (
            <p className='rounded-lg bg-parchment/70 px-3 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-200'>
              <strong>Design Note:</strong> {rationale}
            </p>
          )}

          <div className='flex flex-wrap gap-2.5'>
            <button
              type='button'
              onClick={() => handleExportPng(2)}
              className='inline-flex items-center gap-1.5 rounded-lg border border-brass/40 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:bg-gray-800 dark:text-gray-100'
            >
              <Download className='h-3.5 w-3.5' /> Export PNG (Free)
            </button>
            <button
              type='button'
              onClick={() => handleExportPng(4)}
              className='inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-4 py-2 text-xs font-semibold text-ink ring-1 ring-brass hover:bg-amber-100'
            >
              <Crown className='h-3.5 w-3.5 text-brass' /> 300 DPI Print PNG (Pro)
            </button>
            <button
              type='button'
              onClick={handleExportSvg}
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
            >
              <Sparkles className='h-3.5 w-3.5' /> Vector SVG + POD License (Pro)
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
