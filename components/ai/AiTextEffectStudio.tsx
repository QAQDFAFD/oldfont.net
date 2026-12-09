'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Crown, Download, FileCode2, Sparkles, Wand2 } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { AI_CREDIT_COSTS } from '@/lib/billing'
import { fontOptions, studioFontVariables } from '@/lib/fonts'
import { downloadSvgFile, triggerDownload } from '@/lib/studio-export'
import type { TextEffectStylePreset } from '@/lib/studio-presets'
import { buildFallbackArtSvg } from '@/lib/svg-art-sanitizer'

const MATERIAL_PRESETS: {
  id: TextEffectStylePreset
  label: string
  badge: string
  bg: [string, string]
  stops: [string, string, string]
  shadow: string
  glow?: string
}[] = [
  {
    id: 'gold-foil',
    label: '24K Gold Foil',
    badge: 'Best Seller',
    bg: ['#181512', '#261f16'],
    stops: ['#fff3c4', '#d4a64a', '#7c5616'],
    shadow: 'rgba(0,0,0,0.65)'
  },
  {
    id: 'gothic-chrome',
    label: 'Liquid Chrome',
    badge: 'Streetwear',
    bg: ['#0d1017', '#1a202c'],
    stops: ['#f8fafc', '#94a3b8', '#1e293b'],
    shadow: 'rgba(15,23,42,0.8)',
    glow: 'rgba(148,163,184,0.35)'
  },
  {
    id: 'carved-wood',
    label: 'Carved Oak Wood',
    badge: 'Tavern',
    bg: ['#2d1b10', '#4a2e1b'],
    stops: ['#e6c79c', '#b47d46', '#5e391b'],
    shadow: 'rgba(0,0,0,0.7)'
  },
  {
    id: 'crimson-wax',
    label: 'Royal Crimson Wax',
    badge: 'Seal',
    bg: ['#220c10', '#3a141b'],
    stops: ['#fca5a5', '#b91c1c', '#450a0a'],
    shadow: 'rgba(0,0,0,0.65)'
  },
  {
    id: 'aged-letterpress',
    label: '1890s Letterpress',
    badge: 'Print',
    bg: ['#f7f1e3', '#e7dec8'],
    stops: ['#292524', '#1c1917', '#44403c'],
    shadow: 'rgba(255,255,255,0.85)'
  },
  {
    id: '90s-neon',
    label: '80s/90s Retro Neon',
    badge: 'Glow',
    bg: ['#090614', '#1c0f33'],
    stops: ['#f472b6', '#e879f9', '#38bdf8'],
    shadow: 'rgba(232,121,249,0.75)',
    glow: 'rgba(56,189,248,0.6)'
  },
  {
    id: 'embroidered-patch',
    label: 'Varsity Embroidery',
    badge: 'Apparel',
    bg: ['#18241d', '#24362b'],
    stops: ['#fef3c7', '#f59e0b', '#b45309'],
    shadow: 'rgba(0,0,0,0.5)'
  },
  {
    id: 'stone-engraving',
    label: 'Chiseled Marble',
    badge: 'Roman',
    bg: ['#d6d3cd', '#bcb7ae'],
    stops: ['#57534e', '#292524', '#78716c'],
    shadow: 'rgba(255,255,255,0.65)'
  }
]

const CREATIVE_PROMPT_CHIPS = [
  'Victorian baroque filigree corners & crest seal',
  'Gothic cathedral pointed arch & thorny roses',
  'Heavy metal 3D chrome bevels & sharp blades',
  'Botanical olive laurels & heritage tavern emblem'
] as const

export default function AiTextEffectStudio({
  initialText = 'OldFont',
  initialFontId = 'unifraktur'
}: {
  initialText?: string
  initialFontId?: string
}) {
  const { user, hasProExports, consumeCredits, openPaywall, openAuthModal, setServerQuotaRemaining } =
    useUser()
  const [text, setText] = useState(initialText)
  const [fontId, setFontId] = useState(initialFontId)
  const [presetId, setPresetId] = useState<TextEffectStylePreset>('gold-foil')
  const [customPrompt, setCustomPrompt] = useState('')
  const [transparentBackdrop, setTransparentBackdrop] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null)
  const [aiSvg, setAiSvg] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgContainerRef = useRef<HTMLDivElement>(null)
  const studioContainerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const rawHash = window.location.hash.replace(/^#/, '')
    const rawSearch = window.location.search.replace(/^\?/, '')
    const params = new URLSearchParams(rawHash || rawSearch)
    const presetText = params.get('text')?.trim().slice(0, 60)
    const presetFont = params.get('font')?.trim()
    if (presetText) setText(presetText)
    if (presetFont && fontOptions.some(f => f.id === presetFont)) {
      setFontId(presetFont)
    }
  }, [])

  const selectedFont = useMemo(
    () => fontOptions.find(f => f.id === fontId) ?? fontOptions[3],
    [fontId]
  )
  const activePreset = useMemo(
    () => MATERIAL_PRESETS.find(p => p.id === presetId) ?? MATERIAL_PRESETS[0],
    [presetId]
  )

  const resolveComputedFontFamily = useCallback(() => {
    if (typeof document === 'undefined') return 'serif'
    const host = studioContainerRef.current ?? document.body
    const probe = document.createElement('span')
    probe.style.fontFamily = selectedFont.fontFamily
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    host.appendChild(probe)
    const computedFamily = getComputedStyle(probe).fontFamily || 'serif'
    host.removeChild(probe)
    return computedFamily
  }, [selectedFont.fontFamily])

  const renderProceduralEffect = useCallback(
    async (scale = 1) => {
      const canvas = canvasRef.current
      if (!canvas) return null
      await document.fonts.ready

      const width = 960 * scale
      const height = 540 * scale
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return null

      ctx.clearRect(0, 0, width, height)

      if (!transparentBackdrop) {
        const bgGrad = ctx.createLinearGradient(0, 0, width, height)
        bgGrad.addColorStop(0, activePreset.bg[0])
        bgGrad.addColorStop(1, activePreset.bg[1])
        ctx.fillStyle = bgGrad
        ctx.fillRect(0, 0, width, height)

        const rad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          width * 0.1,
          width / 2,
          height / 2,
          width * 0.65
        )
        rad.addColorStop(0, 'rgba(255,255,255,0.06)')
        rad.addColorStop(1, 'rgba(0,0,0,0.38)')
        ctx.fillStyle = rad
        ctx.fillRect(0, 0, width, height)
      }

      const computedFamily = resolveComputedFontFamily()
      const displayText = text.trim() || 'OldFont'
      let fontSize = 116 * scale
      ctx.font = `700 ${fontSize}px ${computedFamily}`
      while (ctx.measureText(displayText).width > width * 0.84 && fontSize > 32 * scale) {
        fontSize -= 4 * scale
        ctx.font = `700 ${fontSize}px ${computedFamily}`
      }

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const cx = width / 2
      const cy = height / 2

      const depth = presetId === 'aged-letterpress' ? 2 * scale : 6 * scale
      for (let i = depth; i >= 1; i -= 1) {
        ctx.fillStyle = activePreset.shadow
        ctx.fillText(displayText, cx + i * 0.8, cy + i)
      }

      if (activePreset.glow) {
        ctx.shadowColor = activePreset.glow
        ctx.shadowBlur = 24 * scale
      }

      const grad = ctx.createLinearGradient(cx, cy - fontSize * 0.55, cx, cy + fontSize * 0.55)
      grad.addColorStop(0, activePreset.stops[0])
      grad.addColorStop(0.5, activePreset.stops[1])
      grad.addColorStop(1, activePreset.stops[2])
      ctx.fillStyle = grad
      ctx.fillText(displayText, cx, cy)

      ctx.shadowBlur = 0
      ctx.lineWidth = 1.5 * scale
      ctx.strokeStyle = activePreset.stops[0]
      ctx.globalAlpha = 0.45
      ctx.strokeText(displayText, cx, cy)
      ctx.globalAlpha = 1

      return canvas.toDataURL('image/png')
    },
    [activePreset, presetId, resolveComputedFontFamily, text, transparentBackdrop]
  )

  useEffect(() => {
    setAiImageUrl(null)
    setAiSvg(null)
    renderProceduralEffect(1)
  }, [renderProceduralEffect])

  const handleGenerate = async () => {
    if (!text.trim()) return
    if (!consumeCredits(AI_CREDIT_COSTS.textEffect, `ai_text_effect_${presetId}`)) {
      return
    }
    setIsGenerating(true)
    setStatusMessage(null)
    try {
      const computedFamily = resolveComputedFontFamily()
      const res = await fetch('/api/ai/text-effect', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          fontLabel: selectedFont.label,
          fontFamily: computedFamily,
          stylePreset: presetId,
          customPrompt,
          transparent: transparentBackdrop,
          quality: hasProExports ? 'hd' : 'preview'
        })
      })
      const data = (await res.json()) as {
        mode?: string
        provider?: string
        svg?: string
        imageUrl?: string
        styleLabel?: string
        artDirectionNote?: string
        remainingToday?: number
        code?: string
        error?: string
      }

      if (typeof data.remainingToday === 'number') {
        setServerQuotaRemaining(data.remainingToday)
      }

      if (!res.ok) {
        if (res.status === 401) {
          openAuthModal(data.error)
        } else if (res.status === 429 && data.code === 'QUOTA_EXCEEDED') {
          openPaywall('ai_credits')
        }
        setStatusMessage(data.error || 'Could not generate AI artwork right now.')
        return
      }

      if ((data.mode === 'ai-svg' || data.mode === 'fallback-svg') && data.svg) {
        setAiImageUrl(null)
        setAiSvg(data.svg)
        setStatusMessage(
          data.mode === 'ai-svg'
            ? `DeepSeek Vector SVG: ${data.artDirectionNote || data.styleLabel}`
            : data.artDirectionNote || `${data.styleLabel} vector plate ready.`
        )
      } else if (data.mode === 'ai' && data.imageUrl) {
        setAiSvg(null)
        setAiImageUrl(data.imageUrl)
        setStatusMessage(`AI rendered ${data.styleLabel} artwork.`)
      } else {
        setAiSvg(null)
        await renderProceduralEffect(1)
        setStatusMessage(
          `Rendered ${data.styleLabel || activePreset.label} with 100% accurate glyph geometry.`
        )
      }
      trackFontEvent('ai_generate_success', presetId, 'ai_effect')
    } catch (error) {
      console.error(error)
      setStatusMessage('Could not render AI effect right now. Try another style or phrase.')
    } finally {
      setIsGenerating(false)
    }
  }

  const exportSvgContainerToPng = async (scale: number): Promise<string | null> => {
    const node = svgContainerRef.current
    if (!node) return null
    try {
      const { toPng } = await import('html-to-image')
      await document.fonts.ready
      return await toPng(node, {
        cacheBust: true,
        pixelRatio: scale,
        backgroundColor: transparentBackdrop ? undefined : activePreset.bg[0]
      })
    } catch (err) {
      console.warn('toPng on SVG container failed, falling back to procedural canvas:', err)
      return renderProceduralEffect(scale)
    }
  }

  const handleDownloadStandard = async () => {
    if (aiImageUrl) {
      triggerDownload(aiImageUrl, `oldfont-ai-${presetId}.png`)
      return
    }
    if (aiSvg) {
      const pngUrl = await exportSvgContainerToPng(1)
      if (pngUrl) triggerDownload(pngUrl, `oldfont-ai-${presetId}.png`)
      return
    }
    const url = await renderProceduralEffect(1)
    if (url) triggerDownload(url, `oldfont-ai-${presetId}.png`)
  }

  const handleDownloadSvg = async () => {
    if (!hasProExports) {
      openPaywall('export_svg')
      return
    }
    if (aiSvg) {
      downloadSvgFile(aiSvg, `oldfont-ai-${presetId}.svg`)
      trackFontEvent('export_svg_success', presetId, 'svg')
      return
    }
    const svg = buildFallbackArtSvg({
      text: text.trim() || 'OldFont',
      preset: presetId,
      fontFamily: resolveComputedFontFamily(),
      transparent: transparentBackdrop
    })
    downloadSvgFile(svg, `oldfont-ai-${presetId}.svg`)
    trackFontEvent('export_svg_success', presetId, 'svg')
  }

  const handleDownload4k = async () => {
    if (!hasProExports) {
      openPaywall('export_4k')
      return
    }
    if (aiImageUrl) {
      triggerDownload(aiImageUrl, `oldfont-ai-4k-${presetId}.png`)
      return
    }
    if (aiSvg) {
      const url = await exportSvgContainerToPng(3)
      if (url) {
        triggerDownload(url, `oldfont-ai-4k-${presetId}.png`)
        trackFontEvent('export_4k_success', presetId, 'png_4k')
      }
      return
    }
    const url = await renderProceduralEffect(4)
    if (url) {
      triggerDownload(url, `oldfont-ai-4k-${presetId}.png`)
      trackFontEvent('export_4k_success', presetId, 'png_4k')
    }
  }

  return (
    <section
      ref={studioContainerRef}
      className={`rounded-2xl border border-line bg-white p-5 shadow-soft dark:border-line-dark dark:bg-paper-dark sm:p-6 ${studioFontVariables ?? ''}`}
    >
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 dark:border-line-dark'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            <Sparkles className='h-3.5 w-3.5' /> DeepSeek Vector SVG Art Engine
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-ink-dark sm:text-2xl'>
            AI Vintage Text &amp; Vector Foil Studio
          </h2>
        </div>
        <div className='flex items-center gap-2 text-xs'>
          <span className='rounded-lg bg-parchment px-3 py-1.5 font-semibold text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
            {user.email ? `Credits left: ${user.credits}` : '5 Free Credits · Sign in to Unlock'}
          </span>
          <span className='text-muted dark:text-muted-dark'>Cost: {AI_CREDIT_COSTS.textEffect} credit / render</span>
        </div>
      </div>

      <div className='mt-5 grid gap-6 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <div>
            <label htmlFor='ai-effect-text' className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Text to render (100% spelling accuracy)
            </label>
            <input
              id='ai-effect-text'
              type='text'
              maxLength={60}
              value={text}
              onChange={e => setText(e.target.value)}
              className='mt-1 w-full rounded-lg border border-line-strong bg-parchment/40 px-3 py-2.5 text-base font-medium text-ink outline-none focus:border-brass dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
              placeholder='Enter brand, title or tattoo phrase...'
            />
          </div>

          <div>
            <label htmlFor='ai-effect-font' className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Base Typography
            </label>
            <select
              id='ai-effect-font'
              value={fontId}
              onChange={e => setFontId(e.target.value)}
              className='mt-1 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-sm text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              {fontOptions.map(f => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Select Material Finish
            </p>
            <div className='mt-2 grid grid-cols-2 gap-2'>
              {MATERIAL_PRESETS.map(p => (
                <button
                  key={p.id}
                  type='button'
                  onClick={() => setPresetId(p.id)}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? 'border-brass bg-brass/15 font-semibold text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted hover:border-ink/40 dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  <span>{p.label}</span>
                  <span className='rounded bg-black/10 px-1.5 py-0.5 text-[10px] dark:bg-white/10'>{p.badge}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor='ai-custom-prompt' className='block text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
              Ornament &amp; Lighting Direction
            </label>
            <input
              id='ai-custom-prompt'
              type='text'
              maxLength={180}
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              placeholder='e.g. baroque filigree crest, thorny roses, warm candlelight...'
              className='mt-1 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-xs text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            />
            <div className='mt-2 flex flex-wrap gap-1.5'>
              {CREATIVE_PROMPT_CHIPS.map(chip => (
                <button
                  key={chip}
                  type='button'
                  onClick={() => setCustomPrompt(chip)}
                  className='rounded-full border border-line bg-parchment/60 px-2.5 py-1 text-[10px] font-medium text-muted transition hover:border-ink/40 hover:text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark dark:hover:text-ink-dark'
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          <label className='flex items-center gap-2 text-xs text-muted dark:text-muted-dark'>
            <input
              type='checkbox'
              checked={transparentBackdrop}
              onChange={e => setTransparentBackdrop(e.target.checked)}
              className='h-4 w-4 accent-brass'
            />
            Render on transparent alpha background (for shirts &amp; logos)
          </label>

          <button
            type='button'
            disabled={isGenerating || !text.trim()}
            onClick={handleGenerate}
            className='flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-[#FAF8F4] shadow-md transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            <Wand2 className='h-4 w-4 text-brass' />
            {isGenerating
              ? 'Generating Vector SVG Art...'
              : `Generate AI Vector Art (${AI_CREDIT_COSTS.textEffect} Credit)`}
          </button>
        </div>

        <div className='space-y-3 lg:col-span-7'>
          <div
            className='relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl border border-line dark:border-line-dark'
            style={{
              backgroundColor: transparentBackdrop ? '#ffffff' : activePreset.bg[0],
              backgroundImage: transparentBackdrop
                ? 'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)'
                : undefined,
              backgroundSize: transparentBackdrop ? '16px 16px' : undefined
            }}
          >
            {aiImageUrl ? (
              <img
                src={aiImageUrl}
                alt={`${text} in ${activePreset.label}`}
                className='max-h-[400px] w-full object-contain'
              />
            ) : aiSvg ? (
              <div
                ref={svgContainerRef}
                aria-label={`${text} AI generated vector artwork`}
                className='flex w-full items-center justify-center [&>svg]:h-auto [&>svg]:max-h-[420px] [&>svg]:w-full'
                dangerouslySetInnerHTML={{ __html: aiSvg }}
              />
            ) : (
              <canvas ref={canvasRef} className='h-auto w-full max-w-full' />
            )}
          </div>

          {statusMessage && (
            <p className='rounded-lg bg-parchment/70 px-3 py-2 text-xs font-medium text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
              {statusMessage}
            </p>
          )}

          <div className='flex flex-wrap gap-2.5'>
            <button
              type='button'
              onClick={handleDownloadStandard}
              className='inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <Download className='h-3.5 w-3.5' /> Download Preview PNG
            </button>
            <button
              type='button'
              onClick={handleDownloadSvg}
              className='inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <FileCode2 className='h-3.5 w-3.5 text-brass' />
              {hasProExports ? 'Download Vector .SVG' : 'Vector .SVG (Pro)'}
            </button>
            <button
              type='button'
              onClick={handleDownload4k}
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
            >
              <Crown className='h-3.5 w-3.5 text-amber-400' />
              {hasProExports ? 'Download 4K Transparent PNG' : '4K Transparent + License (Pro)'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
