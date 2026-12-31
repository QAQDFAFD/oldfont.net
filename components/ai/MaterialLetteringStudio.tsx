'use client'

import { useMemo, useRef, useState } from 'react'
import { Check, Crown, Download, FileCode2, Image as ImageIcon, Sparkles, Wand2 } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import {
  applyPreviewWatermark,
  createGlyphReferenceDataUrl,
  processGeneratedImageToTransparent
} from '@/lib/ai-image-client'
import { AI_CREDIT_COSTS, PRO_AI_4K_CREDIT_COST } from '@/lib/billing'
import { fontOptions, studioFontVariables } from '@/lib/fonts'
import {
  getMaterialPreset,
  isMaterialPresetId,
  MATERIAL_LETTERING_MAX_CHARS,
  MATERIAL_PRESETS,
  type MaterialPresetId
} from '@/lib/material-presets'
import { downloadSvgFile, triggerDownload } from '@/lib/studio-export'
import { getLocalOutlineFontUrl, hasLocalOutlineFont } from '@/lib/studio-presets'

const OUTLINE_STUDIO_FONTS = fontOptions.filter(font => hasLocalOutlineFont(font.id))

type MaterialRenderResult = {
  showcaseDataUrl: string
  transparentDataUrl: string
  originalShowcaseUrl: string
  size: string
  presetId: MaterialPresetId
  fontId: string
  text: string
  model: string
  watermarked: boolean
  width: number
  height: number
}

type MaterialResponse = {
  ok?: boolean
  mode?: string
  model?: string
  size?: string
  dataUrl?: string
  remainingToday?: number
  code?: string
  error?: string
}

export default function MaterialLetteringStudio({
  initialText = 'OldFont',
  initialFontId = 'unifraktur',
  onOpenTattooStudio
}: {
  initialText?: string
  initialFontId?: string
  onOpenTattooStudio?: () => void
}) {
  const { user, hasProExports, consumeCredits, openPaywall, openAuthModal, setServerQuotaRemaining } =
    useUser()
  const defaultFontId = OUTLINE_STUDIO_FONTS.some(font => font.id === initialFontId)
    ? initialFontId
    : 'unifraktur'
  const [text, setText] = useState(Array.from(initialText).slice(0, MATERIAL_LETTERING_MAX_CHARS).join(''))
  const [fontId, setFontId] = useState(defaultFontId)
  const [presetId, setPresetId] = useState<MaterialPresetId>('antique-gold-foil')
  const [customDirection, setCustomDirection] = useState('')
  const [proSize, setProSize] = useState<'2K' | '4K'>('2K')
  const [isGenerating, setIsGenerating] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'transparent' | 'showcase'>('transparent')
  const [result, setResult] = useState<MaterialRenderResult | null>(null)
  const studioRef = useRef<HTMLElement>(null)

  const selectedFont = useMemo(
    () => OUTLINE_STUDIO_FONTS.find(font => font.id === fontId) ?? OUTLINE_STUDIO_FONTS[0],
    [fontId]
  )
  const preset = useMemo(
    () => getMaterialPreset(isMaterialPresetId(presetId) ? presetId : 'antique-gold-foil'),
    [presetId]
  )
  const charCount = Array.from(text).length
  const requestedSize = hasProExports ? proSize : '1K'
  const creditCost =
    hasProExports && proSize === '4K'
      ? PRO_AI_4K_CREDIT_COST
      : AI_CREDIT_COSTS.materialLettering

  const handleGenerate = async () => {
    const cleanText = Array.from(text.trim()).slice(0, MATERIAL_LETTERING_MAX_CHARS).join('')
    if (!cleanText) {
      setErrorMessage(`Please enter 1–${MATERIAL_LETTERING_MAX_CHARS} characters.`)
      return
    }
    if (!consumeCredits(creditCost, `material_lettering_${presetId}`)) return

    setIsGenerating(true)
    setErrorMessage(null)
    setStatusMessage('Step 1/3 — drawing the deterministic high-contrast glyph reference canvas...')
    try {
      const reference = await createGlyphReferenceDataUrl({
        text: cleanText,
        fontFamilyCss: selectedFont.fontFamily,
        mode: preset.referenceMode,
        maxChars: MATERIAL_LETTERING_MAX_CHARS,
        host: studioRef.current
      })
      setReferenceDataUrl(reference.dataUrl)

      setStatusMessage(
        `Step 2/3 — Gemini is applying "${preset.label}" while locking every glyph, letter, and proportion...`
      )
      const response = await fetch('/api/ai/material-lettering', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          presetId,
          fontId,
          referenceImage: reference.dataUrl,
          size: requestedSize,
          aspectRatio: '16:9',
          customDirection: customDirection.trim() || undefined
        })
      })
      let data: MaterialResponse = {}
      try {
        data = (await response.json()) as MaterialResponse
      } catch {
        data = {}
      }

      if (typeof data.remainingToday === 'number') {
        setServerQuotaRemaining(data.remainingToday)
      }

      if (!response.ok) {
        if (response.status === 401) {
          openAuthModal(data.error)
        } else if (response.status === 403 && data.code === 'PRO_REQUIRED') {
          openPaywall('ai_credits')
        } else if (response.status === 429 && data.code === 'QUOTA_EXCEEDED') {
          openPaywall('ai_credits')
        }
        setErrorMessage(
          data.error ||
            'AI material lettering could not complete right now. Your free deterministic text, PNG, and outlined SVG tools still work.'
        )
        setStatusMessage(null)
        return
      }

      if (!data.dataUrl) {
        setErrorMessage('The AI engine returned no image. Please try again.')
        setStatusMessage(null)
        return
      }

      setStatusMessage('Step 3/3 — extracting the alpha matte and refining transparent cutout edges...')
      const processed = await processGeneratedImageToTransparent({
        dataUrl: data.dataUrl,
        background: preset.background
      })
      const watermarked = !hasProExports
      const transparentDataUrl = watermarked
        ? await applyPreviewWatermark(processed.transparentDataUrl)
        : processed.transparentDataUrl
      const showcaseDataUrl = watermarked
        ? await applyPreviewWatermark(processed.showcaseDataUrl)
        : processed.showcaseDataUrl

      setResult({
        showcaseDataUrl,
        transparentDataUrl,
        originalShowcaseUrl: processed.showcaseDataUrl,
        size: data.size || requestedSize,
        presetId,
        fontId,
        text: cleanText,
        model: data.model || 'gemini-nano-banana-2.1',
        watermarked,
        width: processed.width,
        height: processed.height
      })
      setViewMode('transparent')
      setStatusMessage(
        hasProExports
          ? `${preset.label} rendered at ${data.size || requestedSize} with a clean transparent alpha matte.`
          : `Free 1K preview render ready (lightly watermarked). The Pro Export Pass unlocks watermark-free 2K/4K PNG + matching outlined SVG.`
      )
      trackFontEvent('ai_generate_success', presetId, 'ai_effect')
    } catch (error) {
      console.error('Material lettering generation failed:', error)
      setErrorMessage(
        'Could not generate AI material lettering right now. Please try again in a moment.'
      )
      setStatusMessage(null)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadTransparent = () => {
    if (!result) return
    triggerDownload(
      result.transparentDataUrl,
      `oldfont-${result.presetId}-${result.size}-transparent.png`
    )
    trackFontEvent('export_png_success', result.presetId, 'png')
  }

  const handleDownloadShowcase = () => {
    if (!result) return
    triggerDownload(
      result.showcaseDataUrl,
      `oldfont-${result.presetId}-${result.size}-showcase.png`
    )
  }

  const handleDownloadOutlinedSvg = async () => {
    if (!hasProExports) {
      openPaywall('export_svg')
      return
    }
    if (!result) {
      setErrorMessage('Generate a material render first, then download the matching outlined SVG.')
      return
    }
    try {
      const fontUrl = getLocalOutlineFontUrl(result.fontId)
      if (!fontUrl) {
        setErrorMessage('That font is not one of the 24 local outline-able fonts. Choose a local font and regenerate.')
        return
      }
      const fontResponse = await fetch(fontUrl)
      if (!fontResponse.ok) throw new Error('Font file unavailable')
      const fontBuffer = await fontResponse.arrayBuffer()
      const { generateOutlinedSvgFromFontData } = await import('@/lib/outlined-text')
      const outlined = await generateOutlinedSvgFromFontData(fontBuffer, {
        text: result.text,
        fontSize: 120,
        letterSpacing: 2,
        lineHeight: 1.15,
        curve: 'straight',
        padding: 40,
        inkColor: '#111827',
        background: null,
        title: `${result.text} — matching outlined vector`
      })
      downloadSvgFile(outlined.svg, `oldfont-${result.presetId}-outlined-vector.svg`)
      trackFontEvent('export_svg_success', result.presetId, 'svg')
      setStatusMessage(
        `Exported matching true outlined SVG (${outlined.glyphCount} glyph <path> outlines, zero <text>).`
      )
    } catch (error) {
      console.error('Matching outlined SVG export failed:', error)
      setErrorMessage('Could not create the matching outlined SVG. Please try again.')
    }
  }

  return (
    <section
      ref={studioRef}
      data-testid='material-lettering-studio'
      className={`rounded-2xl border border-line bg-white p-5 shadow-soft dark:border-line-dark dark:bg-paper-dark sm:p-6 ${studioFontVariables ?? ''}`}
    >
      <div className='flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4 dark:border-line-dark'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            <Sparkles className='h-3.5 w-3.5' /> Gemini Image Engine · Glyph-Locked
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-ink-dark sm:text-2xl'>
            3D Vintage Material Art Lettering Studio
          </h2>
          <p className='mt-1 max-w-2xl text-xs text-muted dark:text-muted-dark'>
            Deterministic glyph reference → real Gemini material render → alpha-matte transparent PNG cutout + matching
            opentype.js outlined vector SVG.
          </p>
        </div>
        <div className='flex flex-wrap items-center gap-2 text-xs'>
          <span className='rounded-lg bg-parchment px-3 py-1.5 font-semibold text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
            {user.email
              ? `${user.credits} ${hasProExports ? 'HD AI Render Credits' : 'free preview renders'} left today`
              : '2 free AI previews / day · sign in to unlock'}
          </span>
          <span className='text-muted dark:text-muted-dark'>
            {hasProExports ? `${creditCost} credit${creditCost > 1 ? 's' : ''} / ${requestedSize}` : 'Free preview: 1K watermarked'}
          </span>
        </div>
      </div>

      <div className='mt-4 grid gap-2 text-[11px] font-medium text-muted dark:text-muted-dark sm:grid-cols-3'>
        <div className='rounded-lg border border-line bg-parchment/50 px-3 py-2 dark:border-line-dark dark:bg-[#1c1b18]'>
          <span className='font-semibold text-ink dark:text-ink-dark'>Step 1 · Glyph lock</span> Exact font glyph
          reference canvas ({preset.referenceMode.replace('-', ' ')})
        </div>
        <div className='rounded-lg border border-line bg-parchment/50 px-3 py-2 dark:border-line-dark dark:bg-[#1c1b18]'>
          <span className='font-semibold text-ink dark:text-ink-dark'>Step 2 · Gemini material</span> {preset.label} on
          pure {preset.background === 'black' ? '#000000' : '#FFFFFF'}
        </div>
        <div className='rounded-lg border border-line bg-parchment/50 px-3 py-2 dark:border-line-dark dark:bg-[#1c1b18]'>
          <span className='font-semibold text-ink dark:text-ink-dark'>Step 3 · Alpha cutout</span> Transparent PNG +
          original showcase + outlined SVG
        </div>
      </div>

      <div className='mt-5 grid gap-6 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <div>
            <label
              htmlFor='material-text-input'
              className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'
            >
              Text to render ({charCount}/{MATERIAL_LETTERING_MAX_CHARS} chars · exact spelling locked)
            </label>
            <input
              id='material-text-input'
              type='text'
              inputMode='text'
              maxLength={MATERIAL_LETTERING_MAX_CHARS}
              value={text}
              onChange={event =>
                setText(Array.from(event.target.value).slice(0, MATERIAL_LETTERING_MAX_CHARS).join(''))
              }
              className='mt-1 min-h-11 w-full rounded-lg border border-line-strong bg-parchment/40 px-3 py-2.5 text-base font-medium text-ink outline-none focus:border-brass dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
              placeholder='OldFont, Loyalty, 1998...'
            />
          </div>

          <div>
            <label
              htmlFor='material-font-select'
              className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'
            >
              Base Old English / Gothic / Vintage Font (24 local outline-able faces)
            </label>
            <select
              id='material-font-select'
              value={fontId}
              onChange={event => setFontId(event.target.value)}
              className='mt-1 min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-sm text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              {OUTLINE_STUDIO_FONTS.map(font => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Select 3D Material Finish (6 presets)
            </p>
            <div className='mt-2 grid grid-cols-2 gap-2'>
              {MATERIAL_PRESETS.map(item => (
                <button
                  key={item.id}
                  type='button'
                  aria-pressed={presetId === item.id}
                  onClick={() => setPresetId(item.id)}
                  className={`flex min-h-11 flex-col items-start justify-center rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                    presetId === item.id
                      ? 'border-brass bg-brass/15 font-semibold text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted hover:border-ink/40 dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  <span className='flex w-full items-center justify-between gap-1'>
                    <span>{item.label}</span>
                    {presetId === item.id && <Check className='h-3.5 w-3.5 shrink-0 text-brass' />}
                  </span>
                  <span className='mt-0.5 rounded bg-black/10 px-1.5 py-0.5 text-[10px] font-medium dark:bg-white/10'>
                    {item.badge}
                  </span>
                </button>
              ))}
            </div>
            <p className='mt-2 text-xs text-muted dark:text-muted-dark'>{preset.description}</p>
          </div>

          <div>
            <label
              htmlFor='material-custom-direction'
              className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'
            >
              Optional Art Direction (never changes spelling or layout)
            </label>
            <input
              id='material-custom-direction'
              type='text'
              maxLength={180}
              value={customDirection}
              onChange={event => setCustomDirection(event.target.value)}
              placeholder='e.g. warm candlelight, subtle hammered foil texture...'
              className='mt-1 min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-xs text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            />
          </div>

          {hasProExports ? (
            <div>
              <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
                HD Render Size (Pro Export Pass)
              </p>
              <div className='mt-2 grid grid-cols-2 gap-2'>
                <button
                  type='button'
                  aria-pressed={proSize === '2K'}
                  onClick={() => setProSize('2K')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    proSize === '2K'
                      ? 'border-brass bg-brass/15 text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  2K transparent / high-res · 1 credit
                </button>
                <button
                  type='button'
                  aria-pressed={proSize === '4K'}
                  onClick={() => setProSize('4K')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    proSize === '4K'
                      ? 'border-brass bg-brass/15 text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  4K print-ready master · 2 credits
                </button>
              </div>
            </div>
          ) : (
            <div className='rounded-lg border border-dashed border-brass/40 bg-parchment/40 px-3 py-2.5 text-xs text-gray-700 dark:bg-[#1c1b18] dark:text-gray-300'>
              <strong className='text-ink dark:text-ink-dark'>Free preview:</strong> 1K watermarked render, 2 per day
              with free email sign-in. The $4.99 one-time Pro Export Pass adds 20 never-expiring HD credits (2K, 4K) +
              watermark-free downloads + matching outlined SVG.
            </div>
          )}

          <button
            type='button'
            disabled={isGenerating || !text.trim()}
            onClick={() => void handleGenerate()}
            className='flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-[#FAF8F4] shadow-md transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            <Wand2 className='h-4 w-4 text-brass' />
            {isGenerating
              ? 'Rendering with Gemini...'
              : hasProExports
                ? `Render ${preset.label} (${creditCost} credit${creditCost > 1 ? 's' : ''})`
                : `Render Free 1K Preview (${AI_CREDIT_COSTS.materialLettering} credit)`}
          </button>
        </div>

        <div className='space-y-3 lg:col-span-7'>
          <div
            className='relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl border border-line dark:border-line-dark'
            style={{
              backgroundColor: preset.background === 'black' ? '#09090b' : '#f8fafc',
              backgroundImage:
                viewMode === 'transparent' && result
                  ? 'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)'
                  : undefined,
              backgroundSize: viewMode === 'transparent' && result ? '18px 18px' : undefined
            }}
          >
            {result ? (
              <div className='flex h-full w-full flex-col items-center justify-center p-3'>
                <img
                  src={viewMode === 'transparent' ? result.transparentDataUrl : result.showcaseDataUrl}
                  alt={`${result.text} rendered in ${preset.label} (${viewMode === 'transparent' ? 'transparent cutout' : 'showcase'})`}
                  width={result.width}
                  height={result.height}
                  className='max-h-[400px] w-full object-contain drop-shadow-sm'
                />
                {result.watermarked && (
                  <span className='pointer-events-none absolute right-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white'>
                    Free 1K Preview · Watermarked
                  </span>
                )}
              </div>
            ) : (
              <div className='flex h-full w-full flex-col items-center justify-center p-4'>
                <img
                  src={preset.sampleImage}
                  alt={`${preset.label} local preset showcase`}
                  width={640}
                  height={400}
                  loading='lazy'
                  decoding='async'
                  className='max-h-[300px] w-full rounded-lg object-contain'
                />
                <span className='mt-2 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white'>
                  Local preset showcase · your text renders live with Gemini
                </span>
              </div>
            )}
          </div>

          {result && (
            <div className='flex flex-wrap items-center gap-2'>
              <button
                type='button'
                onClick={() => setViewMode('transparent')}
                aria-pressed={viewMode === 'transparent'}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  viewMode === 'transparent'
                    ? 'border-ink bg-ink text-[#FAF8F4] dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'border-line bg-white text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                }`}
              >
                <ImageIcon className='mr-1 inline h-3.5 w-3.5' /> Transparent PNG (checkerboard)
              </button>
              <button
                type='button'
                onClick={() => setViewMode('showcase')}
                aria-pressed={viewMode === 'showcase'}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  viewMode === 'showcase'
                    ? 'border-ink bg-ink text-[#FAF8F4] dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'border-line bg-white text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                }`}
              >
                Original Showcase Version
              </button>
              <span className='text-[11px] text-muted dark:text-muted-dark'>
                {result.size} · alpha matte from pure {preset.background === 'black' ? '#000000' : '#FFFFFF'}
              </span>
            </div>
          )}

          {referenceDataUrl && (
            <details className='rounded-lg border border-line bg-parchment/40 px-3 py-2 text-xs dark:border-line-dark dark:bg-[#1c1b18]'>
              <summary className='flex min-h-11 cursor-pointer items-center font-semibold text-ink dark:text-ink-dark'>
                Step 1 deterministic glyph reference ({preset.referenceMode.replace('-', ' ')})
              </summary>
              <img
                src={referenceDataUrl}
                alt='High-contrast deterministic glyph reference canvas'
                width={320}
                height={180}
                className='mt-2 h-auto w-full max-w-xs rounded border border-line'
              />
            </details>
          )}

          {statusMessage && (
            <p
              role='status'
              className='rounded-lg bg-parchment/70 px-3 py-2 text-xs font-medium text-ink dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p
              role='alert'
              className='rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
            >
              {errorMessage}
            </p>
          )}

          <div className='flex flex-wrap gap-2.5'>
            <button
              type='button'
              disabled={!result}
              onClick={handleDownloadTransparent}
              className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment disabled:opacity-50 dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <Download className='h-3.5 w-3.5' />
              {hasProExports ? `Download ${result?.size ?? requestedSize} Transparent PNG` : 'Download 1K Preview PNG'}
            </button>
            <button
              type='button'
              disabled={!result}
              onClick={handleDownloadShowcase}
              className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment disabled:opacity-50 dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <ImageIcon className='h-3.5 w-3.5' /> Download Showcase PNG
            </button>
            <button
              type='button'
              onClick={() => void handleDownloadOutlinedSvg()}
              className='inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
            >
              <Crown className='h-3.5 w-3.5 text-amber-400' />
              <FileCode2 className='h-3.5 w-3.5' />
              {hasProExports ? 'Matching Outlined SVG (true <path>)' : 'Matching Outlined SVG (Pro)'}
            </button>
          </div>

          {onOpenTattooStudio && (
            <p className='text-xs text-muted dark:text-muted-dark'>
              Want this lettering on real skin?{' '}
              <button
                type='button'
                onClick={onOpenTattooStudio}
                className='inline-flex min-h-11 items-center font-semibold text-brass underline underline-offset-4'
              >
                Open the AI Tattoo Skin Try-On studio →
              </button>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
