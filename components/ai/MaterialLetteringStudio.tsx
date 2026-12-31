'use client'

import { useMemo, useRef, useState } from 'react'
import { Check, Download, FileCode2, Image as ImageIcon, Sparkles, Wand2 } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import {
  applyPreviewWatermark,
  createGlyphReferenceDataUrl,
  processGeneratedImageToTransparent,
  type GlyphReferenceEngine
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

type RenderSize = '1K' | '2K' | '4K'
type PreviewStageMode = 'showcase' | 'transparent'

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

const RESOLUTION_OPTIONS: Array<{ id: RenderSize; label: string; sub: string; proOnly: boolean }> = [
  { id: '1K', label: '1K Preview', sub: 'Free · watermarked', proOnly: false },
  { id: '2K', label: '2K HD', sub: '1 credit · transparent', proOnly: true },
  { id: '4K', label: '4K Print', sub: '2 credits · 300DPI', proOnly: true }
]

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
  const [renderSize, setRenderSize] = useState<RenderSize>('2K')
  const [viewMode, setViewMode] = useState<PreviewStageMode>('showcase')
  const [isGenerating, setIsGenerating] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | null>(null)
  const [referenceEngine, setReferenceEngine] = useState<GlyphReferenceEngine | null>(null)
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
  const selectedFontUrl = getLocalOutlineFontUrl(selectedFont.id)
  const selectedFontWeight = selectedFontUrl && /bold/i.test(selectedFontUrl) ? 700 : 400
  const requestedSize: RenderSize = hasProExports ? renderSize : '1K'
  const creditCost =
    hasProExports && requestedSize === '4K'
      ? PRO_AI_4K_CREDIT_COST
      : AI_CREDIT_COSTS.materialLettering

  const handleSelectResolution = (size: RenderSize) => {
    if (size !== '1K' && !hasProExports) {
      openPaywall('ai_credits')
      setErrorMessage(
        '2K HD and 4K Print renders are included with the $4.99 Pro Export Pass (checkout paused). Free accounts get 1K watermarked previews.'
      )
      return
    }
    setErrorMessage(null)
    setRenderSize(size)
  }

  const handleGenerate = async () => {
    const cleanText = Array.from(text.trim()).slice(0, MATERIAL_LETTERING_MAX_CHARS).join('')
    if (!cleanText) {
      setErrorMessage(`Please enter 1–${MATERIAL_LETTERING_MAX_CHARS} characters.`)
      return
    }
    if (!consumeCredits(creditCost, `material_lettering_${presetId}`)) return

    setIsGenerating(true)
    setErrorMessage(null)
    setStatusMessage(
      'Step 1/3 — drawing the deterministic glyph reference from local .ttf outlines via opentype.js...'
    )
    try {
      const reference = await createGlyphReferenceDataUrl({
        text: cleanText,
        fontFamilyCss: selectedFont.fontFamily,
        mode: preset.referenceMode,
        maxChars: MATERIAL_LETTERING_MAX_CHARS,
        host: studioRef.current,
        fontId: selectedFont.id,
        fontUrl: selectedFontUrl,
        fontWeight: selectedFontWeight
      })
      setReferenceDataUrl(reference.dataUrl)
      setReferenceEngine(reference.engine)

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

  const stageIsDark = viewMode === 'showcase'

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
            Vintage 3D Art Lettering Studio
          </h2>
          <p className='mt-1 max-w-2xl text-xs text-muted dark:text-muted-dark'>
            Left: phrase, font, 6 material presets &amp; resolution. Right: dark showcase or transparent checkerboard
            stage with transparent PNG + true outlined SVG downloads.
          </p>
        </div>
        <div className='flex flex-wrap items-center gap-2 text-xs'>
          <span className='rounded-lg bg-parchment px-3 py-1.5 font-semibold text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
            {user.email
              ? `${user.credits} ${hasProExports ? 'HD AI Render Credits' : 'free preview renders'} left today`
              : '2 free AI previews / day · sign in to unlock'}
          </span>
          <span className='text-muted dark:text-muted-dark'>
            {hasProExports
              ? `${creditCost} credit${creditCost > 1 ? 's' : ''} / ${requestedSize}`
              : 'Free 1K preview · watermarked'}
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
          outlined vector SVG
        </div>
      </div>

      <div className='mt-5 grid gap-6 lg:grid-cols-12'>
        {/* Left controls */}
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
              Base Font (24 local outline-able Old English / Gothic / Vintage faces)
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
              3D Material Preset (6 visual finishes)
            </p>
            <div className='mt-2 grid grid-cols-2 gap-2'>
              {MATERIAL_PRESETS.map(item => {
                const selected = presetId === item.id
                return (
                  <button
                    key={item.id}
                    type='button'
                    aria-pressed={selected}
                    onClick={() => setPresetId(item.id)}
                    className={`group min-h-11 overflow-hidden rounded-xl border text-left transition ${
                      selected
                        ? 'border-brass bg-brass/10 ring-2 ring-brass/30'
                        : 'border-line bg-white hover:border-ink/50 dark:border-line-dark dark:bg-[#1c1b18]'
                    }`}
                  >
                    <img
                      src={item.sampleImage}
                      alt={`${item.label} material preset preview`}
                      width={640}
                      height={400}
                      loading='lazy'
                      decoding='async'
                      className='h-20 w-full object-cover'
                    />
                    <span className='block px-2 py-1.5'>
                      <span className='flex items-center justify-between gap-1 text-[11px] font-semibold leading-tight text-ink dark:text-ink-dark'>
                        <span>{item.label}</span>
                        {selected && <Check className='h-3.5 w-3.5 shrink-0 text-brass' />}
                      </span>
                      <span className='mt-1 inline-block rounded bg-parchment px-1.5 py-0.5 text-[10px] font-medium text-gray-700 dark:bg-[#24221e] dark:text-gray-200'>
                        {item.badge}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <p className='mt-2 text-xs text-gray-700 dark:text-gray-300'>{preset.description}</p>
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

          <div>
            <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Resolution (1K Preview / 2K HD / 4K Print)
            </p>
            <div className='mt-2 grid grid-cols-3 gap-2'>
              {RESOLUTION_OPTIONS.map(option => {
                const active = requestedSize === option.id
                const locked = option.proOnly && !hasProExports
                return (
                  <button
                    key={option.id}
                    type='button'
                    aria-pressed={active}
                    onClick={() => handleSelectResolution(option.id)}
                    className={`min-h-11 rounded-lg border px-2 py-2 text-left text-[11px] font-semibold transition ${
                      active
                        ? 'border-ink bg-ink text-[#FAF8F4] dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                        : 'border-line bg-parchment/40 text-ink hover:border-ink/50 dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                    }`}
                  >
                    <span className='flex items-center justify-between gap-1'>
                      <span>{option.label}</span>
                      {locked && (
                        <span className='rounded bg-brass px-1 py-0.5 text-[9px] font-bold uppercase text-white'>
                          Pro
                        </span>
                      )}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10px] font-normal ${
                        active ? 'text-[#e6e0d6] dark:text-[#3f3a33]' : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {locked ? 'Pro Export Pass' : option.sub}
                    </span>
                  </button>
                )
              })}
            </div>
            {!hasProExports && (
              <p className='mt-2 text-[11px] leading-relaxed text-gray-700 dark:text-gray-300'>
                Free email sign-in includes 2 watermarked 1K preview renders/day. The $4.99 one-time Pro Export Pass
                (billing paused) unlocks watermark-free 2K HD / 4K Print + matching outlined SVG.
              </p>
            )}
          </div>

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

        {/* Right independent preview stage */}
        <div className='space-y-3 lg:col-span-7'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Preview Stage
            </p>
            <div
              role='group'
              aria-label='Preview stage background'
              className='inline-flex rounded-lg border border-line bg-parchment p-1 dark:border-line-dark dark:bg-[#1c1b18]'
            >
              <button
                type='button'
                aria-pressed={viewMode === 'showcase'}
                onClick={() => setViewMode('showcase')}
                className={`min-h-11 rounded-md px-3 py-2 text-xs font-semibold transition ${
                  viewMode === 'showcase'
                    ? 'bg-ink text-[#FAF8F4] dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'text-ink hover:bg-white dark:text-ink-dark dark:hover:bg-[#24221e]'
                }`}
              >
                Dark Showcase
              </button>
              <button
                type='button'
                aria-pressed={viewMode === 'transparent'}
                onClick={() => setViewMode('transparent')}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition ${
                  viewMode === 'transparent'
                    ? 'bg-ink text-[#FAF8F4] dark:bg-[#f3f0ea] dark:text-[#151412]'
                    : 'text-ink hover:bg-white dark:text-ink-dark dark:hover:bg-[#24221e]'
                }`}
              >
                <ImageIcon className='h-3.5 w-3.5' /> Transparent
              </button>
            </div>
          </div>

          <div
            data-testid='material-lettering-preview-stage'
            className={`relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border p-4 ${
              stageIsDark
                ? 'border-[#2a2825] bg-[#09090b]'
                : 'border-line dark:border-line-dark'
            }`}
            style={
              stageIsDark
                ? {
                    backgroundImage:
                      'radial-gradient(circle at 50% 42%, #241f18 0%, #0b0a09 58%, #050505 100%)'
                  }
                : {
                    backgroundColor: '#ffffff',
                    backgroundImage:
                      'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
                    backgroundSize: '18px 18px'
                  }
            }
          >
            <span className='pointer-events-none absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white'>
              {stageIsDark ? 'Dark Showcase' : 'Transparent Checkerboard'}
            </span>
            {result ? (
              <div className='flex h-full w-full flex-col items-center justify-center p-3'>
                <img
                  src={viewMode === 'transparent' ? result.transparentDataUrl : result.showcaseDataUrl}
                  alt={`${result.text} rendered in ${preset.label} (${viewMode === 'transparent' ? 'transparent cutout' : 'dark showcase'})`}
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
                <span className='mt-2 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white'>
                  Local preset showcase · your text renders live with Gemini
                </span>
              </div>
            )}
          </div>

          {result && (
            <p className='text-[11px] text-muted dark:text-muted-dark'>
              {result.size} · alpha matte from pure {preset.background === 'black' ? '#000000' : '#FFFFFF'} ·{' '}
              {result.watermarked ? 'light watermark on free preview' : 'watermark-free'}
            </p>
          )}

          {/* Primary dual download actions */}
          <div className='grid gap-2.5 sm:grid-cols-2'>
            <button
              type='button'
              disabled={!result}
              onClick={handleDownloadTransparent}
              className='inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-white px-4 py-2.5 text-left text-sm font-semibold text-ink transition hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-50 dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <Download className='h-4 w-4 shrink-0 text-brass' />
              <span className='flex flex-col leading-tight'>
                <span>Download Transparent PNG</span>
                <span className='mt-0.5 text-[10px] font-medium text-gray-700 dark:text-gray-300'>
                  {result
                    ? `${result.size}${result.watermarked ? ' · free watermarked preview' : ' · watermark-free'}`
                    : `Generate a ${requestedSize} render first`}
                </span>
              </span>
            </button>
            <button
              type='button'
              onClick={() => void handleDownloadOutlinedSvg()}
              className='inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-left text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
            >
              <FileCode2 className='h-4 w-4 shrink-0 text-brass' />
              <span className='flex flex-col leading-tight'>
                <span>Download Outlined Vector SVG</span>
                <span className='mt-0.5 text-[10px] font-medium text-[#d6d0c6] dark:text-[#4a443c]'>
                  {hasProExports ? 'True <path> outlines · zero <text>' : 'Pro Export Pass · true <path>'}
                </span>
              </span>
            </button>
          </div>

          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'>
            <button
              type='button'
              disabled={!result}
              onClick={handleDownloadShowcase}
              className='inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline decoration-line-strong underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 dark:text-ink-dark'
            >
              <ImageIcon className='h-3.5 w-3.5 text-brass' /> Download Showcase PNG
            </button>
            <span className='text-[11px] text-muted dark:text-muted-dark'>
              {result ? `Rendered with ${result.model}` : 'Free 1K preview · Pro unlocks 2K/4K + true outlined SVG'}
            </span>
          </div>

          {referenceDataUrl && (
            <details className='rounded-lg border border-line bg-parchment/40 px-3 py-2 text-xs dark:border-line-dark dark:bg-[#1c1b18]'>
              <summary className='flex min-h-11 cursor-pointer items-center font-semibold text-ink dark:text-ink-dark'>
                Step 1 deterministic glyph reference ({preset.referenceMode.replace('-', ' ')} ·{' '}
                {referenceEngine === 'opentype'
                  ? 'opentype.js exact glyph outlines'
                  : referenceEngine === 'canvas-fallback'
                    ? 'canvas font fallback'
                    : 'building'})
              </summary>
              <img
                src={referenceDataUrl}
                alt={`High-contrast deterministic glyph reference for ${text.trim() || 'OldFont'} drawn from ${selectedFont.label}`}
                width={1280}
                height={720}
                data-testid='glyph-reference-image'
                data-reference-engine={referenceEngine ?? 'unknown'}
                data-reference-font={selectedFont.id}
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
