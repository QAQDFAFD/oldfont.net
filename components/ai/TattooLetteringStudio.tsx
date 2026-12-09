'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Crown, FlipHorizontal, Sparkles, Upload } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { AI_CREDIT_COSTS } from '@/lib/billing'
import { studioFontVariables } from '@/lib/fonts'
import { formatDateAsRomanNumerals } from '@/lib/roman-numerals'
import { downloadSvgFile, generateVectorSvgString, triggerDownload } from '@/lib/studio-export'
import { LOCAL_FONT_FILE_BY_ID } from '@/lib/studio-presets'

const TATTOO_FONTS = [
  { id: 'unifraktur', label: 'Old English (Fraktur)', fontFamily: 'var(--font-blackletter), cursive' },
  { id: 'unifraktur-maguntia', label: 'Classic Old English', fontFamily: 'var(--font-unifraktur-maguntia), cursive' },
  { id: 'pirata', label: 'Chicano / Gothic Bold', fontFamily: 'var(--font-pirata), cursive' },
  { id: 'typewriter', label: 'Fine-Line Typewriter', fontFamily: 'var(--font-typewriter), monospace' },
  { id: 'eagle-lake', label: 'Cursive Tattoo Script', fontFamily: 'var(--font-eagle-lake), cursive' },
  { id: 'monsieur-la-doulaise', label: 'Fine Copperplate Script', fontFamily: 'var(--font-monsieur-la-doulaise), cursive' },
  { id: 'cinzel', label: 'Roman Numerals (Cinzel)', fontFamily: 'var(--font-gothic), serif' },
  { id: 'medieval', label: 'Medieval Sharp', fontFamily: 'var(--font-medieval), cursive' },
  { id: 'texturina', label: 'Texturina Gothic', fontFamily: 'var(--font-texturina), serif' }
]

const PLACEMENTS: { id: string; label: string; skinTone: string; curveNote: string }[] = [
  { id: 'inner forearm', label: 'Inner Forearm', skinTone: '#e5baa0', curveNote: 'Ideal for 18–34px crisp lettering' },
  { id: 'collarbone', label: 'Collarbone', skinTone: '#ecc4ab', curveNote: 'Subtle arch follows clavicle curve' },
  { id: 'wrist', label: 'Wrist / Minimal', skinTone: '#d9a78b', curveNote: 'Keep fine-line typewriter or script bold enough to avoid ink spread' },
  { id: 'upper back', label: 'Upper Back / Spine', skinTone: '#c58c6d', curveNote: 'Works great with Old English or stacked Roman dates' }
]

export default function TattooLetteringStudio() {
  const { user, hasProExports, consumeCredits, openPaywall, openAuthModal, setServerQuotaRemaining } =
    useUser()
  const [text, setText] = useState('Memento Mori')
  const [fontId, setFontId] = useState('unifraktur')
  const [placementId, setPlacementId] = useState('inner forearm')
  const [fontSize, setFontSize] = useState(44)
  const [rotation, setRotation] = useState(-4)
  const [inkOpacity, setInkOpacity] = useState(0.84)
  const [mirrorStencil, setMirrorStencil] = useState(true)
  const [romanDateInput, setRomanDateInput] = useState('1998-05-14')
  const [skinImageSrc, setSkinImageSrc] = useState<string | null>(null)
  const [aiMockupUrl, setAiMockupUrl] = useState<string | null>(null)
  const [isGeneratingAi, setIsGeneratingAi] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const selectedFont = useMemo(
    () => TATTOO_FONTS.find(f => f.id === fontId) ?? TATTOO_FONTS[0],
    [fontId]
  )
  const placement = useMemo(
    () => PLACEMENTS.find(p => p.id === placementId) ?? PLACEMENTS[0],
    [placementId]
  )

  const romanConverted = useMemo(
    () => formatDateAsRomanNumerals(romanDateInput, 'mdy', ' · '),
    [romanDateInput]
  )

  const drawSkinPreview = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    await document.fonts.ready

    const width = 760
    const height = 400
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, width, height)

    if (skinImageSrc) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      await new Promise<void>(resolve => {
        img.onload = () => resolve()
        img.onerror = () => resolve()
        img.src = skinImageSrc
      })
      const scale = Math.max(width / Math.max(img.width, 1), height / Math.max(img.height, 1))
      const drawW = img.width * scale
      const drawH = img.height * scale
      ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH)
    } else {
      // Realistic stylized arm/skin surface gradient
      const bg = ctx.createLinearGradient(0, 0, width, height)
      bg.addColorStop(0, '#2a221e')
      bg.addColorStop(1, '#1a1614')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      ctx.save()
      ctx.beginPath()
      ctx.roundRect(60, 56, width - 120, height - 112, 130)
      const skinGrad = ctx.createLinearGradient(0, 56, 0, height - 56)
      skinGrad.addColorStop(0, '#f3d2be')
      skinGrad.addColorStop(0.45, placement.skinTone)
      skinGrad.addColorStop(1, '#b88367')
      ctx.fillStyle = skinGrad
      ctx.fill()
      ctx.restore()
    }

    // Resolve CSS variable font family within the studio font scope
    const host = canvas.parentElement ?? document.body
    const probe = document.createElement('span')
    probe.style.fontFamily = selectedFont.fontFamily
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    host.appendChild(probe)
    const computedFamily = getComputedStyle(probe).fontFamily || 'serif'
    host.removeChild(probe)

    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.globalCompositeOperation = 'multiply'
    ctx.globalAlpha = inkOpacity
    ctx.fillStyle = '#14191c'
    ctx.shadowColor = 'rgba(20, 35, 42, 0.35)'
    ctx.shadowBlur = 1.5
    ctx.font = `400 ${fontSize}px ${computedFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text.trim() || 'Memento Mori', 0, 0)
    ctx.restore()
  }, [fontSize, inkOpacity, placement.skinTone, rotation, selectedFont.fontFamily, skinImageSrc, text])

  useEffect(() => {
    setAiMockupUrl(null)
    drawSkinPreview()
  }, [drawSkinPreview])

  const handleUploadSkinPhoto = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setSkinImageSrc(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleAiRealismTryOn = async () => {
    if (!text.trim()) return
    if (!consumeCredits(AI_CREDIT_COSTS.tattooPreview, 'ai_tattoo_tryon')) return
    setIsGeneratingAi(true)
    setStatusMessage(null)
    try {
      const res = await fetch('/api/ai/tattoo-preview', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          fontStyle: selectedFont.label,
          placement: placement.id
        })
      })
      const data = (await res.json()) as {
        mode?: string
        provider?: string
        imageUrl?: string
        guidance?: string
        recommendedRotation?: number
        recommendedOpacity?: number
        needleAdvice?: string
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
        setStatusMessage(data.error || 'Tattoo preview update failed.')
        return
      }
      if (data.mode === 'ai' && data.imageUrl) {
        setAiMockupUrl(data.imageUrl)
      } else if (data.mode === 'ai-directed') {
        if (typeof data.recommendedRotation === 'number') setRotation(data.recommendedRotation)
        if (typeof data.recommendedOpacity === 'number') setInkOpacity(data.recommendedOpacity)
      }
      const needlePrefix = data.needleAdvice ? `[${data.needleAdvice}] ` : ''
      setStatusMessage(`${needlePrefix}${data.guidance || 'Skin preview updated.'}`)
      trackFontEvent('ai_generate_success', fontId, 'tattoo_preview')
    } catch (error) {
      console.error(error)
      setStatusMessage('Tattoo preview update failed.')
    } finally {
      setIsGeneratingAi(false)
    }
  }

  const handleDownloadStencil = async () => {
    if (!hasProExports) {
      openPaywall('export_stencil')
      return
    }
    const localFile = LOCAL_FONT_FILE_BY_ID[selectedFont.id]
    const { svg } = await generateVectorSvgString({
      text,
      fontFamily: selectedFont.fontFamily,
      fontUrl: localFile ? `/fonts/${localFile}` : undefined,
      fontSize: Math.max(fontSize, 48),
      letterSpacing: 1,
      lineHeight: 1.2,
      inkColor: '#000000',
      strokeColor: '#000000',
      strokeWidth: 2,
      backgroundColor: '#ffffff',
      transparent: false,
      padding: 36,
      curve: 'straight',
      frame: 'none',
      effect: 'tattoo-stencil',
      mirror: mirrorStencil
    })
    downloadSvgFile(svg, `oldfont-tattoo-stencil-${selectedFont.id}.svg`)
    trackFontEvent('export_stencil_success', selectedFont.id, 'stencil')
    setStatusMessage('Tattoo Thermal Stencil SVG downloaded!')
  }

  const handleDownloadMockupPng = () => {
    if (aiMockupUrl) {
      triggerDownload(aiMockupUrl, `oldfont-tattoo-tryon-${selectedFont.id}.png`)
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    triggerDownload(canvas.toDataURL('image/png'), `oldfont-tattoo-preview-${selectedFont.id}.png`)
    trackFontEvent('export_png_success', selectedFont.id, 'png')
  }

  return (
    <section className={`rounded-2xl border border-brass/35 bg-white p-5 shadow-soft dark:bg-gray-900 sm:p-6 ${studioFontVariables ?? ''}`}>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-brass/20 pb-4'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            Tattoo Lettering &amp; Skin Try-On Studio
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-gray-100 sm:text-2xl'>
            Preview Your Tattoo Text on Skin &amp; Export Stencil
          </h2>
        </div>
        <span className='rounded-lg bg-parchment px-3 py-1.5 text-xs font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'>
          AI Credits: {user.credits}
        </span>
      </div>

      <div className='mt-5 grid gap-6 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <div>
            <label htmlFor='tattoo-text-input' className='block text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300'>
              Tattoo Phrase, Name or Quote
            </label>
            <input
              id='tattoo-text-input'
              type='text'
              maxLength={60}
              value={text}
              onChange={e => setText(e.target.value)}
              className='mt-1 w-full rounded-lg border border-brass/35 bg-parchment/40 px-3 py-2.5 text-base text-ink dark:bg-gray-800 dark:text-gray-100'
            />
          </div>

          {/* Roman Numeral Date Converter */}
          <div className='rounded-xl border border-brass/25 bg-parchment/40 p-3 dark:bg-gray-800/60'>
            <p className='text-xs font-semibold text-ink dark:text-gray-100'>
              Roman Numeral Date Tattoo Helper
            </p>
            <div className='mt-2 flex flex-wrap items-center gap-2'>
              <input
                type='date'
                value={romanDateInput}
                onChange={e => setRomanDateInput(e.target.value)}
                aria-label='Convert date to Roman numerals'
                className='rounded border border-brass/30 bg-white px-2 py-1 text-xs text-ink dark:bg-gray-900 dark:text-gray-100'
              />
              <button
                type='button'
                onClick={() => {
                  if (romanConverted) {
                    setText(romanConverted)
                    setFontId('cinzel')
                  }
                }}
                className='rounded bg-ink px-2.5 py-1 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
              >
                Use {romanConverted || 'Roman Date'}
              </button>
            </div>
          </div>

          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label htmlFor='tattoo-font-select' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Tattoo Font Style
              </label>
              <select
                id='tattoo-font-select'
                value={fontId}
                onChange={e => setFontId(e.target.value)}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                {TATTOO_FONTS.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor='tattoo-placement-select' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Body Placement
              </label>
              <select
                id='tattoo-placement-select'
                value={placementId}
                onChange={e => setPlacementId(e.target.value)}
                className='mt-1 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                {PLACEMENTS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='grid grid-cols-3 gap-2 text-xs'>
            <label className='space-y-1'>
              <span>Size ({fontSize}px)</span>
              <input
                type='range'
                min={20}
                max={92}
                value={fontSize}
                onChange={e => setFontSize(Number(e.target.value))}
                className='w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Angle ({rotation}°)</span>
              <input
                type='range'
                min={-30}
                max={30}
                value={rotation}
                onChange={e => setRotation(Number(e.target.value))}
                className='w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Settled Ink</span>
              <input
                type='range'
                min={0.5}
                max={0.98}
                step={0.02}
                value={inkOpacity}
                onChange={e => setInkOpacity(Number(e.target.value))}
                className='w-full accent-brass'
              />
            </label>
          </div>

          <div
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault()
              const file = e.dataTransfer.files?.[0]
              if (file) handleUploadSkinPhoto(file)
            }}
            className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-line-strong px-3 py-2 text-xs transition hover:border-ink/50 dark:border-line-dark'
          >
            <span>Drop or upload your own skin photo:</span>
            <label className='inline-flex cursor-pointer items-center gap-1 rounded bg-parchment px-2.5 py-1 font-semibold text-ink hover:border-ink/40 dark:bg-[#1c1b18] dark:text-ink-dark'>
              <Upload className='h-3.5 w-3.5 text-brass' /> Upload Arm / Photo
              <input
                type='file'
                accept='image/*'
                className='sr-only'
                onChange={e => {
                  const file = e.target.files?.[0]
                  if (file) handleUploadSkinPhoto(file)
                }}
              />
            </label>
          </div>

          <label className='flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300'>
            <input
              type='checkbox'
              checked={mirrorStencil}
              onChange={e => setMirrorStencil(e.target.checked)}
              className='h-4 w-4 accent-brass'
            />
            <FlipHorizontal className='h-3.5 w-3.5 text-brass' />
            Mirror-flip Stencil for artist thermal transfer paper
          </label>

          <button
            type='button'
            disabled={isGeneratingAi || !text.trim()}
            onClick={handleAiRealismTryOn}
            className='flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-[#FAF8F4] shadow transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            <Sparkles className='h-4 w-4 text-brass' />
            {isGeneratingAi ? 'Blending on Skin...' : `AI Photorealistic Skin Try-On (${AI_CREDIT_COSTS.tattooPreview} Credit)`}
          </button>
        </div>

        <div className='space-y-3 lg:col-span-7'>
          <div className='overflow-hidden rounded-xl border border-brass/30 bg-[#1a1614]'>
            {aiMockupUrl ? (
              <img src={aiMockupUrl} alt={`AI tattoo preview for ${text}`} className='h-[360px] w-full object-contain' />
            ) : (
              <canvas ref={canvasRef} className='h-auto w-full' />
            )}
          </div>
          <p className='text-xs text-gray-600 dark:text-gray-300'>
            <strong>Artist Tip ({placement.label}):</strong> {placement.curveNote}.
          </p>
          {statusMessage && (
            <p className='rounded-lg bg-parchment px-3 py-2 text-xs font-medium text-ink dark:bg-gray-800 dark:text-gray-200'>
              {statusMessage}
            </p>
          )}
          <div className='flex flex-wrap gap-2.5'>
            <button
              type='button'
              onClick={handleDownloadMockupPng}
              className='rounded-lg border border-brass/40 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:bg-gray-800 dark:text-gray-100'
            >
              Download Skin Try-On PNG (Free)
            </button>
            <button
              type='button'
              onClick={handleDownloadStencil}
              className='inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
            >
              <Crown className='h-3.5 w-3.5 text-amber-300' />
              {hasProExports ? 'Download Thermal Stencil SVG' : 'Export Tattoo Stencil SVG ($4.99 Pass / Pro)'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
