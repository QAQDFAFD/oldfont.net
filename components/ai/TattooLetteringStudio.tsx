'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Crown, Download, FlipHorizontal, Sparkles, Upload } from 'lucide-react'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import {
  TATTOO_PHOTO_MAX_EDGE,
  applyPreviewWatermark,
  compressImageToDataUrl,
  createTattooGlyphReferenceDataUrl,
  fetchImageUrlToCompressedDataUrl,
  inferCanvasFontWeight,
  resolveFontFamilyForCanvas,
  type GlyphReferenceEngine
} from '@/lib/ai-image-client'
import { inferAspectRatioFromDimensions } from '@/lib/ai-request'
import { AI_CREDIT_COSTS, PRO_AI_4K_CREDIT_COST } from '@/lib/billing'
import { studioFontVariables } from '@/lib/fonts'
import { formatDateAsRomanNumerals } from '@/lib/roman-numerals'
import { downloadSvgFile, triggerDownload } from '@/lib/studio-export'
import { getLocalOutlineFontUrl, hasLocalOutlineFont } from '@/lib/studio-presets'
import {
  STENCIL_WIDTH_PRESETS,
  generateThermalStencilFromFontData,
  type StencilFillMode,
  type StencilWidthInches,
  type ThermalStencilResult
} from '@/lib/thermal-stencil'
import { buildThermalStencilPdf, svgToPngDataUrl } from '@/lib/pdf-export'

const TATTOO_FONTS = [
  { id: 'unifraktur', label: 'Old English (UnifrakturCook)', fontFamily: 'var(--font-blackletter), cursive' },
  { id: 'unifraktur-maguntia', label: 'Classic Old English', fontFamily: 'var(--font-unifraktur-maguntia), cursive' },
  { id: 'pirata', label: 'Chicano / Gothic Bold', fontFamily: 'var(--font-pirata), cursive' },
  { id: 'texturina', label: 'Texturina Gothic', fontFamily: 'var(--font-texturina), serif' },
  { id: 'typewriter', label: 'Fine-Line Typewriter', fontFamily: 'var(--font-typewriter), monospace' },
  { id: 'eagle-lake', label: 'Cursive Tattoo Script', fontFamily: 'var(--font-eagle-lake), cursive' },
  { id: 'monsieur-la-doulaise', label: 'Fine Copperplate Script', fontFamily: 'var(--font-monsieur-la-doulaise), cursive' },
  { id: 'meddon', label: 'Handwritten Script (Meddon)', fontFamily: 'var(--font-meddon), cursive' },
  { id: 'cinzel', label: 'Roman Numerals (Cinzel)', fontFamily: 'var(--font-gothic), serif' }
].filter(font => hasLocalOutlineFont(font.id))

const PLACEMENTS: { id: string; label: string; skinTone: string; note: string }[] = [
  { id: 'Forearm', label: 'Forearm', skinTone: '#e5baa0', note: 'Ideal for 18–34px crisp lettering along the inner forearm.' },
  { id: 'Collarbone', label: 'Collarbone', skinTone: '#ecc4ab', note: 'Subtle arch follows the collarbone curve.' },
  { id: 'Wrist', label: 'Wrist', skinTone: '#d9a78b', note: 'Keep fine-line script or typewriter bold enough to avoid ink spread.' },
  { id: 'Neck', label: 'Neck', skinTone: '#deb097', note: 'Compact placement; use bold blackletter or short numerals.' },
  { id: 'Chest', label: 'Chest', skinTone: '#e8bfa6', note: 'Great for stacked Old English or bold script statements.' },
  { id: 'Back', label: 'Back', skinTone: '#d6a184', note: 'Room for wide lettering, names, and Roman numeral dates.' }
]

const SAMPLE_PHOTOS = [
  {
    id: 'forearm',
    label: 'Forearm Sample',
    src: '/samples/body-forearm.webp',
    alt: 'Royalty-free illustrated forearm skin sample for tattoo try-on'
  },
  {
    id: 'collarbone',
    label: 'Collarbone Sample',
    src: '/samples/body-collarbone.webp',
    alt: 'Royalty-free illustrated collarbone skin sample for tattoo try-on'
  },
  {
    id: 'wrist',
    label: 'Wrist Sample',
    src: '/samples/body-wrist.webp',
    alt: 'Royalty-free illustrated wrist skin sample for tattoo try-on'
  }
] as const

type SampleId = (typeof SAMPLE_PHOTOS)[number]['id']

type PhotoSelection =
  | { kind: 'sample'; sampleId: SampleId; src: string }
  | { kind: 'upload'; src: string; dataUrl: string; width: number; height: number; name: string }

type TryOnResult = {
  beforeUrl: string
  afterUrl: string
  watermarked: boolean
  size: string
  text: string
  fontId: string
  placement: string
}

type TattooResponse = {
  ok?: boolean
  model?: string
  size?: string
  dataUrl?: string
  remainingToday?: number
  code?: string
  error?: string
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function TattooLetteringStudio() {
  const { user, hasProExports, consumeCredits, openPaywall, openAuthModal, setServerQuotaRemaining } =
    useUser()
  const [text, setText] = useState('Memento Mori')
  const [fontId, setFontId] = useState('unifraktur')
  const [placementId, setPlacementId] = useState('Forearm')
  const [fontSize, setFontSize] = useState(58)
  const [rotation, setRotation] = useState(-4)
  const [inkOpacity, setInkOpacity] = useState(0.86)
  const [positionX, setPositionX] = useState(50)
  const [positionY, setPositionY] = useState(52)
  const [isDragging, setIsDragging] = useState(false)
  const [romanDateInput, setRomanDateInput] = useState('1998-05-14')
  const [photo, setPhoto] = useState<PhotoSelection>({
    kind: 'sample',
    sampleId: 'forearm',
    src: '/samples/body-forearm.webp'
  })
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [aiSize, setAiSize] = useState<'2K' | '4K'>('2K')
  const [isGeneratingAi, setIsGeneratingAi] = useState(false)
  const [aiResult, setAiResult] = useState<TryOnResult | null>(null)
  const [compareValue, setCompareValue] = useState(50)
  const [glyphReferenceUrl, setGlyphReferenceUrl] = useState<string | null>(null)
  const [glyphReferenceEngine, setGlyphReferenceEngine] = useState<GlyphReferenceEngine | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Thermal stencil state
  const [stencilMode, setStencilMode] = useState<StencilFillMode>('outline')
  const [stencilMirror, setStencilMirror] = useState(true)
  const [stencilWidth, setStencilWidth] = useState<StencilWidthInches>(4)
  const [stencilResult, setStencilResult] = useState<ThermalStencilResult | null>(null)
  const [stencilError, setStencilError] = useState<string | null>(null)
  const [stencilBuilding, setStencilBuilding] = useState(false)
  const [stencilVisible, setStencilVisible] = useState(false)
  const stencilSectionRef = useRef<HTMLDivElement>(null)
  const studioRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fontBufferCacheRef = useRef<Record<string, ArrayBuffer>>({})

  const selectedFont = useMemo(
    () => TATTOO_FONTS.find(font => font.id === fontId) ?? TATTOO_FONTS[0],
    [fontId]
  )
  const placement = useMemo(
    () => PLACEMENTS.find(item => item.id === placementId) ?? PLACEMENTS[0],
    [placementId]
  )
  const selectedFontUrl = getLocalOutlineFontUrl(selectedFont.id)
  const selectedFontWeight = selectedFontUrl && /bold/i.test(selectedFontUrl) ? 700 : 400
  const romanConverted = useMemo(
    () => formatDateAsRomanNumerals(romanDateInput, 'mdy', ' · '),
    [romanDateInput]
  )
  const requestedSize = hasProExports ? aiSize : '1K'
  const creditCost =
    hasProExports && aiSize === '4K' ? PRO_AI_4K_CREDIT_COST : AI_CREDIT_COSTS.tattooTryOn

  const drawSkinPreview = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      await document.fonts.ready
    } catch {
      // Ignore font readiness errors.
    }
    const width = 880
    const height = 660
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = placement.skinTone
    ctx.fillRect(0, 0, width, height)

    if (photo.src) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      await new Promise<void>(resolve => {
        img.onload = () => resolve()
        img.onerror = () => resolve()
        img.src = photo.src
      })
      if (img.naturalWidth > 0) {
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight)
        const drawW = img.naturalWidth * scale
        const drawH = img.naturalHeight * scale
        ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH)
      }
    }

    const computedFamily = resolveFontFamilyForCanvas(selectedFont.fontFamily, studioRef.current)
    const displayText = text.trim() || 'Memento Mori'
    const previewWeight = inferCanvasFontWeight({
      fontWeight: selectedFontWeight,
      fontFamilyCss: `${selectedFont.fontFamily} ${computedFamily}`
    })
    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.load(`${previewWeight} ${fontSize}px ${computedFamily}`, displayText)
      } catch {
        // Ignore preview font load warnings; canvas still draws with fallback stack.
      }
      try {
        await document.fonts.ready
      } catch {
        // Ignore font readiness errors.
      }
    }
    const lines = displayText.split(/\r?\n/)
    const lineStep = fontSize * 1.15

    ctx.save()
    ctx.translate((positionX / 100) * width, (positionY / 100) * height)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.globalCompositeOperation = 'multiply'
    ctx.globalAlpha = inkOpacity
    ctx.fillStyle = '#12171a'
    ctx.shadowColor = 'rgba(18, 23, 26, 0.22)'
    ctx.shadowBlur = 1.2
    ctx.font = `${previewWeight} ${fontSize}px ${computedFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const startY = -((lines.length - 1) * lineStep) / 2
    lines.forEach((line, index) => {
      ctx.fillText(line, 0, startY + index * lineStep)
    })
    ctx.restore()
  }, [
    fontSize,
    inkOpacity,
    photo.src,
    placement.skinTone,
    positionX,
    positionY,
    rotation,
    selectedFont.fontFamily,
    selectedFontWeight,
    text
  ])

  useEffect(() => {
    void drawSkinPreview()
  }, [drawSkinPreview])

  const handlePointerPosition = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100)
    const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)
    setPositionX(Math.round(x))
    setPositionY(Math.round(y))
  }

  const handleUploadSkinPhoto = async (file: File) => {
    setUploadError(null)
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a JPG, PNG, or WebP body photo.')
      return
    }
    try {
      const compressed = await compressImageToDataUrl(file, TATTOO_PHOTO_MAX_EDGE)
      setPhoto({
        kind: 'upload',
        src: compressed.dataUrl,
        dataUrl: compressed.dataUrl,
        width: compressed.width,
        height: compressed.height,
        name: file.name.slice(0, 60)
      })
      setStatusMessage(`Photo compressed locally to ${compressed.width}×${compressed.height}px (≤1536px).`)
    } catch (error) {
      console.error('Photo upload failed:', error)
      setUploadError('Could not read that photo. Please try another image file.')
    }
  }

  const selectSamplePhoto = (sampleId: SampleId) => {
    const sample = SAMPLE_PHOTOS.find(item => item.id === sampleId) ?? SAMPLE_PHOTOS[0]
    setUploadError(null)
    setPhoto({ kind: 'sample', sampleId: sample.id, src: sample.src })
  }

  const getTargetPhotoData = async (): Promise<{
    dataUrl: string
    width: number
    height: number
  }> => {
    if (photo.kind === 'upload') {
      return { dataUrl: photo.dataUrl, width: photo.width, height: photo.height }
    }
    return await fetchImageUrlToCompressedDataUrl(photo.src, TATTOO_PHOTO_MAX_EDGE)
  }

  const handleAiRealismTryOn = async () => {
    const cleanText = Array.from(text.trim()).slice(0, 40).join('')
    if (!cleanText) {
      setErrorMessage('Please enter tattoo text first.')
      return
    }
    if (!consumeCredits(creditCost, 'ai_tattoo_tryon')) return

    setIsGeneratingAi(true)
    setStatusMessage('Building exact black-on-white glyph reference from local .ttf outlines via opentype.js...')
    setErrorMessage(null)
    try {
      const glyph = await createTattooGlyphReferenceDataUrl({
        text: cleanText,
        fontFamilyCss: selectedFont.fontFamily,
        maxChars: 40,
        host: studioRef.current,
        fontId: selectedFont.id,
        fontUrl: selectedFontUrl,
        fontWeight: selectedFontWeight
      })
      setGlyphReferenceUrl(glyph.dataUrl)
      setGlyphReferenceEngine(glyph.engine)

      setStatusMessage('Compressing target photo locally (≤1536px)...')
      const targetPhoto = await getTargetPhotoData()
      const aspectRatio = inferAspectRatioFromDimensions(targetPhoto.width, targetPhoto.height)

      setStatusMessage('Gemini is rendering realistic healed tattoo ink on the target skin area...')
      const response = await fetch('/api/ai/tattoo-tryon', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          placement,
          fontLabel: selectedFont.label,
          photoDataUrl: targetPhoto.dataUrl,
          glyphDataUrl: glyph.dataUrl,
          photoWidth: targetPhoto.width,
          photoHeight: targetPhoto.height,
          rotationDeg: rotation,
          positionX: positionX / 100,
          positionY: positionY / 100,
          size: requestedSize,
          aspectRatio
        })
      })
      let data: TattooResponse = {}
      try {
        data = (await response.json()) as TattooResponse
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
            'AI tattoo try-on could not complete right now. The interactive canvas preview and deterministic tools still work.'
        )
        setStatusMessage(null)
        return
      }
      if (!data.dataUrl) {
        setErrorMessage('The AI engine returned no image. Please try again.')
        setStatusMessage(null)
        return
      }

      const watermarked = !hasProExports
      const afterUrl = watermarked ? await applyPreviewWatermark(data.dataUrl) : data.dataUrl
      setAiResult({
        beforeUrl: targetPhoto.dataUrl,
        afterUrl,
        watermarked,
        size: data.size || requestedSize,
        text: cleanText,
        fontId,
        placement: placement.id
      })
      setCompareValue(50)
      setStatusMessage(
        hasProExports
          ? `AI tattoo try-on rendered at ${data.size || requestedSize} for ${placement.label}. Drag the Before/After slider to compare.`
          : `Free 1K AI try-on preview ready (lightly watermarked). Pro Export Pass unlocks watermark-free 2K/4K.`
      )
      trackFontEvent('ai_generate_success', fontId, 'tattoo_preview')
    } catch (error) {
      console.error('AI tattoo try-on failed:', error)
      setErrorMessage('AI tattoo try-on failed. Please try again in a moment.')
      setStatusMessage(null)
    } finally {
      setIsGeneratingAi(false)
    }
  }

  const handleDownloadTryOnPng = () => {
    if (aiResult) {
      triggerDownload(aiResult.afterUrl, `oldfont-ai-tattoo-tryon-${aiResult.fontId}.png`)
      trackFontEvent('export_png_success', aiResult.fontId, 'png')
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    triggerDownload(canvas.toDataURL('image/png'), `oldfont-tattoo-preview-${fontId}.png`)
    trackFontEvent('export_png_success', fontId, 'png')
  }

  // Build the 300DPI thermal stencil preview lazily when the section approaches the viewport.
  useEffect(() => {
    const node = stencilSectionRef.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setStencilVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setStencilVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '240px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const buildStencilNow = useCallback(async (): Promise<ThermalStencilResult | null> => {
    const fontUrl = getLocalOutlineFontUrl(selectedFont.id)
    if (!fontUrl) {
      setStencilError('This font has no local outline file. Choose one of the 24 local fonts.')
      return null
    }
    setStencilBuilding(true)
    setStencilError(null)
    try {
      let buffer = fontBufferCacheRef.current[fontUrl]
      if (!buffer) {
        const response = await fetch(fontUrl)
        if (!response.ok) throw new Error('Local font file unavailable')
        buffer = await response.arrayBuffer()
        fontBufferCacheRef.current[fontUrl] = buffer
      }
      const result = await generateThermalStencilFromFontData(buffer.slice(0), {
        text: text.trim() || 'Memento Mori',
        widthInches: stencilWidth,
        mode: stencilMode,
        mirror: stencilMirror,
        lineHeight: 1.15
      })
      setStencilResult(result)
      return result
    } catch (error) {
      console.error('Thermal stencil build failed:', error)
      setStencilError('Could not build the thermal stencil preview for this text/font.')
      return null
    } finally {
      setStencilBuilding(false)
    }
  }, [selectedFont.id, stencilMirror, stencilMode, stencilWidth, text])

  useEffect(() => {
    if (!stencilVisible) return
    const timer = window.setTimeout(() => {
      void buildStencilNow()
    }, 180)
    return () => window.clearTimeout(timer)
  }, [buildStencilNow, stencilVisible])

  const requireProStencil = (): boolean => {
    if (!hasProExports) {
      openPaywall('export_stencil')
      return false
    }
    return true
  }

  const handleDownloadStencilSvg = async () => {
    if (!requireProStencil()) return
    const result = stencilResult ?? (await buildStencilNow())
    if (!result) return
    downloadSvgFile(
      result.svg,
      `oldfont-thermal-stencil-${fontId}-${result.widthInches}in-${result.mode}${result.mirror ? '-mirrored' : ''}.svg`
    )
    trackFontEvent('export_stencil_success', fontId, 'stencil')
    setStatusMessage(
      `Downloaded clean ${result.widthInches}" 300DPI stencil SVG (${result.widthPx}×${result.heightPx}px, size ruler included).`
    )
  }

  const handleDownloadStencilPng = async () => {
    if (!requireProStencil()) return
    const result = stencilResult ?? (await buildStencilNow())
    if (!result) return
    try {
      const pngUrl = await svgToPngDataUrl(result.svg, result.widthPx, result.heightPx)
      triggerDownload(
        pngUrl,
        `oldfont-thermal-stencil-${fontId}-${result.widthInches}in-300dpi.png`
      )
      trackFontEvent('export_stencil_success', fontId, 'stencil')
      setStatusMessage(`Downloaded 300DPI print-ready PNG stencil (${result.widthPx}×${result.heightPx}px).`)
    } catch (error) {
      console.error('Stencil PNG export failed:', error)
      setErrorMessage('Could not rasterize the stencil PNG. Please try again.')
    }
  }

  const handleDownloadStencilPdf = async () => {
    if (!requireProStencil()) return
    const result = stencilResult ?? (await buildStencilNow())
    if (!result) return
    try {
      const pdfBytes = await buildThermalStencilPdf({
        svg: result.svg,
        widthPx: result.widthPx,
        heightPx: result.heightPx,
        widthInches: result.widthInches,
        heightInches: result.heightInches
      })
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      downloadBlob(blob, `oldfont-thermal-stencil-${fontId}-${result.widthInches}in-300dpi.pdf`)
      trackFontEvent('export_stencil_success', fontId, 'stencil')
      setStatusMessage(
        `Downloaded print-ready PDF stencil (${result.widthInches}" × ${result.heightInches}" physical page at 300DPI).`
      )
    } catch (error) {
      console.error('Stencil PDF export failed:', error)
      setErrorMessage('Could not build the print-ready PDF stencil. Please try again.')
    }
  }

  const switchToStencil = () => {
    stencilSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setStatusMessage('Mirrored 300DPI thermal stencil panel ready for the same text below.')
  }

  return (
    <section
      ref={studioRef}
      data-testid='tattoo-lettering-studio'
      className={`rounded-2xl border border-brass/35 bg-white p-5 shadow-soft dark:bg-gray-900 sm:p-6 ${studioFontVariables ?? ''}`}
    >
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-brass/20 pb-4'>
        <div>
          <span className='inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-semibold text-brass'>
            Tattoo Lettering · Real Skin AI Try-On &amp; Thermal Stencil Studio
          </span>
          <h2 className='mt-1 text-xl font-bold text-ink dark:text-gray-100 sm:text-2xl'>
            Try Tattoo Lettering on Skin &amp; Export a 300DPI Mirrored Stencil
          </h2>
        </div>
        <span className='rounded-lg bg-parchment px-3 py-1.5 text-xs font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'>
          {user.email
            ? `${user.credits} ${hasProExports ? 'HD AI Render Credits' : 'free preview renders'} left today`
            : '2 free AI previews / day · sign in'}
        </span>
      </div>

      <div data-testid='tattoo-core-nav' className='mt-4 grid gap-2 sm:grid-cols-2'>
        <a
          href='#ai-skin-tryon'
          className='flex min-h-11 items-center justify-between gap-2 rounded-xl border border-line bg-parchment/40 px-3 py-2.5 text-left transition hover:border-ink/50 dark:border-line-dark dark:bg-[#1c1b18]'
        >
          <span>
            <span className='block text-sm font-bold text-ink dark:text-ink-dark'>1 · AI Skin Try-On</span>
            <span className='mt-0.5 block text-[11px] text-gray-700 dark:text-gray-300'>
              Upload or 3 built-in samples · position &amp; scale · Before/After drag slider
            </span>
          </span>
          <span aria-hidden='true' className='shrink-0 text-brass'>↓</span>
        </a>
        <a
          href='#thermal-stencil'
          className='flex min-h-11 items-center justify-between gap-2 rounded-xl border border-line bg-parchment/40 px-3 py-2.5 text-left transition hover:border-ink/50 dark:border-line-dark dark:bg-[#1c1b18]'
        >
          <span>
            <span className='block text-sm font-bold text-ink dark:text-ink-dark'>2 · Mirrored Thermal Stencil</span>
            <span className='mt-0.5 block text-[11px] text-gray-700 dark:text-gray-300'>
              Live Outline/Solid preview · 3&quot;–6&quot; ruler · 300DPI PDF/SVG export
            </span>
          </span>
          <span aria-hidden='true' className='shrink-0 text-brass'>↓</span>
        </a>
      </div>

      <div id='ai-skin-tryon' className='scroll-mt-24 mt-5 space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-2 border-b border-brass/20 pb-2'>
          <div>
            <h3 className='text-lg font-bold text-ink dark:text-gray-100'>1 · AI Skin Try-On</h3>
            <p className='mt-0.5 text-xs text-gray-700 dark:text-gray-300'>
              Upload your own skin photo or tap a built-in sample · adjust position, scale &amp; rotation · drag the
              Before/After comparison slider.
            </p>
          </div>
          <span className='rounded-full bg-brass/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-brass'>
            Real Gemini Image Edit
          </span>
        </div>
        <div className='grid gap-6 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <div>
            <label htmlFor='tattoo-text-input' className='block text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300'>
              Tattoo Phrase, Name or Quote (1–40 chars)
            </label>
            <input
              id='tattoo-text-input'
              type='text'
              maxLength={40}
              value={text}
              onChange={event => setText(Array.from(event.target.value).slice(0, 40).join(''))}
              className='mt-1 min-h-11 w-full rounded-lg border border-brass/35 bg-parchment/40 px-3 py-2.5 text-base text-ink dark:bg-gray-800 dark:text-gray-100'
            />
          </div>

          <div className='rounded-xl border border-brass/25 bg-parchment/40 p-3 dark:bg-gray-800/60'>
            <p className='text-xs font-semibold text-ink dark:text-gray-100'>Roman Numeral Date Tattoo Helper</p>
            <div className='mt-2 flex flex-wrap items-center gap-2'>
              <input
                type='date'
                value={romanDateInput}
                onChange={event => setRomanDateInput(event.target.value)}
                aria-label='Convert date to Roman numerals'
                className='min-h-11 rounded border border-brass/30 bg-white px-2 py-1 text-xs text-ink dark:bg-gray-900 dark:text-gray-100'
              />
              <button
                type='button'
                onClick={() => {
                  if (romanConverted) {
                    setText(romanConverted)
                    setFontId('cinzel')
                  }
                }}
                className='min-h-11 rounded bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
              >
                Use {romanConverted || 'Roman Date'}
              </button>
            </div>
          </div>

          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label htmlFor='tattoo-font-select' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Old English / Gothic / Cursive Font
              </label>
              <select
                id='tattoo-font-select'
                value={fontId}
                onChange={event => setFontId(event.target.value)}
                className='mt-1 min-h-11 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                {TATTOO_FONTS.map(font => (
                  <option key={font.id} value={font.id}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor='tattoo-placement-select' className='block text-xs font-semibold text-gray-600 dark:text-gray-300'>
                Body Location Hint
              </label>
              <select
                id='tattoo-placement-select'
                value={placementId}
                onChange={event => setPlacementId(event.target.value)}
                className='mt-1 min-h-11 w-full rounded-lg border border-brass/30 bg-white px-2.5 py-2 text-xs text-ink dark:bg-gray-800 dark:text-gray-100'
              >
                {PLACEMENTS.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className='text-xs font-semibold text-gray-600 dark:text-gray-300'>Target Body Photo (upload or built-in sample)</p>
            <div className='mt-2 grid grid-cols-3 gap-2'>
              {SAMPLE_PHOTOS.map(sample => {
                const active = photo.kind === 'sample' && photo.sampleId === sample.id
                return (
                  <button
                    key={sample.id}
                    type='button'
                    aria-pressed={active}
                    onClick={() => selectSamplePhoto(sample.id)}
                    className={`min-h-11 overflow-hidden rounded-lg border text-left text-[11px] font-semibold transition ${
                      active
                        ? 'border-brass ring-2 ring-brass/40'
                        : 'border-line hover:border-ink/50 dark:border-line-dark'
                    }`}
                  >
                    <img
                      src={sample.src}
                      alt={sample.alt}
                      width={160}
                      height={100}
                      loading='lazy'
                      decoding='async'
                      className='h-16 w-full object-cover'
                    />
                    <span className='block bg-white px-1.5 py-1 text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
                      {sample.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <div
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault()
                const file = event.dataTransfer.files?.[0]
                if (file) void handleUploadSkinPhoto(file)
              }}
              className='mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-line-strong px-3 py-2 text-xs transition hover:border-ink/50 dark:border-line-dark'
            >
              <span>
                {photo.kind === 'upload'
                  ? `Your photo: ${photo.name} (${photo.width}×${photo.height}px)`
                  : 'Or upload your own real body photo (local compress ≤1536px):'}
              </span>
              <label className='inline-flex min-h-11 cursor-pointer items-center gap-1 rounded bg-parchment px-3 py-1 font-semibold text-ink hover:border-ink/40 dark:bg-[#1c1b18] dark:text-ink-dark'>
                <Upload className='h-3.5 w-3.5 text-brass' /> Upload Photo
                <input
                  type='file'
                  accept='image/*'
                  className='sr-only'
                  onChange={event => {
                    const file = event.target.files?.[0]
                    if (file) void handleUploadSkinPhoto(file)
                  }}
                />
              </label>
            </div>
            {uploadError && <p className='mt-1 text-xs text-amber-700 dark:text-amber-300'>{uploadError}</p>}
          </div>

          <div className='grid grid-cols-2 gap-3 text-xs sm:grid-cols-3'>
            <label className='space-y-1'>
              <span>Size ({fontSize}px)</span>
              <input
                type='range'
                min={20}
                max={110}
                value={fontSize}
                onChange={event => setFontSize(Number(event.target.value))}
                className='min-h-11 w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Rotation ({rotation}°)</span>
              <input
                type='range'
                min={-30}
                max={30}
                value={rotation}
                onChange={event => setRotation(Number(event.target.value))}
                className='min-h-11 w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Settled Ink ({inkOpacity.toFixed(2)})</span>
              <input
                type='range'
                min={0.5}
                max={0.98}
                step={0.02}
                value={inkOpacity}
                onChange={event => setInkOpacity(Number(event.target.value))}
                className='min-h-11 w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Position X ({positionX}%)</span>
              <input
                type='range'
                min={0}
                max={100}
                value={positionX}
                onChange={event => setPositionX(Number(event.target.value))}
                className='min-h-11 w-full accent-brass'
              />
            </label>
            <label className='space-y-1'>
              <span>Position Y ({positionY}%)</span>
              <input
                type='range'
                min={0}
                max={100}
                value={positionY}
                onChange={event => setPositionY(Number(event.target.value))}
                className='min-h-11 w-full accent-brass'
              />
            </label>
          </div>

          {hasProExports ? (
            <div>
              <p className='text-xs font-semibold uppercase tracking-wide text-muted dark:text-muted-dark'>
                HD Try-On Size (Pro Export Pass)
              </p>
              <div className='mt-2 grid grid-cols-2 gap-2'>
                <button
                  type='button'
                  aria-pressed={aiSize === '2K'}
                  onClick={() => setAiSize('2K')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    aiSize === '2K'
                      ? 'border-brass bg-brass/15 text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  2K HD · 1 credit
                </button>
                <button
                  type='button'
                  aria-pressed={aiSize === '4K'}
                  onClick={() => setAiSize('4K')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    aiSize === '4K'
                      ? 'border-brass bg-brass/15 text-ink dark:text-white'
                      : 'border-line bg-parchment/30 text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                  }`}
                >
                  4K master · 2 credits
                </button>
              </div>
            </div>
          ) : (
            <div className='rounded-lg border border-dashed border-brass/40 bg-parchment/40 px-3 py-2.5 text-xs text-gray-700 dark:bg-[#1c1b18] dark:text-gray-300'>
              <strong className='text-ink dark:text-ink-dark'>Free preview:</strong> 1K watermarked AI try-on, 2 per day with free email sign-in. The $4.99 one-time Pro Export Pass unlocks 20 never-expiring HD credits (2K/4K), watermark-free downloads, and 300DPI mirrored thermal stencil PDF/SVG exports.
            </div>
          )}

          <button
            type='button'
            disabled={isGeneratingAi || !text.trim()}
            onClick={() => void handleAiRealismTryOn()}
            className='flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-[#FAF8F4] shadow transition hover:bg-[#2b2926] active:scale-[0.98] disabled:opacity-50 dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            <Sparkles className='h-4 w-4 text-brass' />
            {isGeneratingAi
              ? 'Rendering Healed Ink on Skin...'
              : hasProExports
                ? `AI Photorealistic Skin Try-On (${creditCost} credit${creditCost > 1 ? 's' : ''} · ${requestedSize})`
                : 'AI Photorealistic Skin Try-On (Free 1K Preview)'}
          </button>
        </div>

        <div className='space-y-3 lg:col-span-7'>
          {aiResult ? (
            <div className='overflow-hidden rounded-xl border border-brass/30 bg-[#141210]'>
              <div className='relative aspect-[4/3] w-full overflow-hidden'>
                <img
                  src={aiResult.beforeUrl}
                  alt={`Before AI tattoo try-on: ${photo.kind === 'upload' ? 'uploaded' : photo.sampleId} body photo`}
                  width={880}
                  height={660}
                  className='absolute inset-0 h-full w-full object-cover'
                />
                <img
                  src={aiResult.afterUrl}
                  alt={`After AI tattoo try-on: ${aiResult.text} inked on ${aiResult.placement}`}
                  width={880}
                  height={660}
                  className='absolute inset-0 h-full w-full object-cover'
                  style={{ clipPath: `inset(0 0 0 ${compareValue}%)` }}
                />
                <span className='pointer-events-none absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white'>
                  Before
                </span>
                <span className='pointer-events-none absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white'>
                  After {aiResult.watermarked ? '· Free Preview' : `· ${aiResult.size}`}
                </span>
                <div
                  className='pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white/90 shadow'
                  style={{ left: `${compareValue}%` }}
                />
              </div>
              <div className='space-y-1 border-t border-white/10 bg-white p-3 dark:bg-gray-900'>
                <label htmlFor='before-after-slider' className='block text-xs font-semibold text-ink dark:text-gray-100'>
                  Before / After comparison slider ({compareValue}%)
                </label>
                <input
                  id='before-after-slider'
                  type='range'
                  min={0}
                  max={100}
                  value={compareValue}
                  onChange={event => setCompareValue(Number(event.target.value))}
                  aria-label='Before and After comparison slider'
                  className='min-h-11 w-full accent-brass'
                />
                <div className='flex flex-wrap gap-2 pt-1'>
                  <button
                    type='button'
                    onClick={switchToStencil}
                    className='inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
                  >
                    <Crown className='h-3.5 w-3.5 text-amber-300' /> Use same text for 300DPI Mirrored Thermal Stencil ↓
                  </button>
                  <button
                    type='button'
                    onClick={() => {
                      setAiResult(null)
                      setStatusMessage('Back to interactive canvas preview.')
                    }}
                    className='inline-flex min-h-11 items-center rounded-lg border border-line px-3.5 py-2 text-xs font-semibold text-ink dark:border-line-dark dark:text-ink-dark'
                  >
                    Adjust on canvas
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className='overflow-hidden rounded-xl border border-brass/30 bg-[#1a1614]'>
              <canvas
                ref={canvasRef}
                aria-label='Tattoo placement preview canvas — drag to reposition lettering'
                onPointerDown={event => {
                  setIsDragging(true)
                  event.currentTarget.setPointerCapture?.(event.pointerId)
                  handlePointerPosition(event)
                }}
                onPointerMove={event => {
                  if (isDragging) handlePointerPosition(event)
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
                className='h-auto w-full cursor-crosshair touch-none'
              />
            </div>
          )}
          <p className='text-xs text-gray-600 dark:text-gray-300'>
            <strong>Artist Tip ({placement.label}):</strong> {placement.note}{' '}
            {aiResult
              ? 'Drag the slider above to compare the original photo and the healed-ink AI render.'
              : 'Drag directly on the preview (or use Position sliders) to place the lettering before running AI Try-On.'}
          </p>
          {statusMessage && (
            <p role='status' className='rounded-lg bg-parchment px-3 py-2 text-xs font-medium text-ink dark:bg-gray-800 dark:text-gray-200'>
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p role='alert' className='rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'>
              {errorMessage}
            </p>
          )}
          <div className='flex flex-wrap gap-2.5'>
            <button
              type='button'
              onClick={handleDownloadTryOnPng}
              className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-brass/40 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:bg-gray-800 dark:text-gray-100'
            >
              <Download className='h-3.5 w-3.5' />
              {aiResult
                ? aiResult.watermarked
                  ? 'Download Try-On Preview PNG'
                  : `Download ${aiResult.size} Try-On PNG`
                : 'Download Canvas Preview PNG (Free)'}
            </button>
            <button
              type='button'
              onClick={switchToStencil}
              className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <FlipHorizontal className='h-3.5 w-3.5 text-brass' /> Mirrored Thermal Stencil (PDF/SVG)
            </button>
          </div>
          {glyphReferenceUrl && (
            <details className='rounded-lg border border-line bg-parchment/40 px-3 py-2 text-xs dark:border-line-dark dark:bg-[#1c1b18]'>
              <summary className='flex min-h-11 cursor-pointer items-center font-semibold text-ink dark:text-ink-dark'>
                Exact black-on-white glyph reference sent to Gemini (
                {glyphReferenceEngine === 'opentype'
                  ? 'opentype.js exact glyph outlines'
                  : glyphReferenceEngine === 'canvas-fallback'
                    ? 'canvas font fallback'
                    : 'building'})
              </summary>
              <img
                src={glyphReferenceUrl}
                alt={`Exact black-on-white tattoo glyph reference drawn from ${selectedFont.label}`}
                width={1280}
                height={480}
                data-testid='tattoo-glyph-reference-image'
                data-reference-engine={glyphReferenceEngine ?? 'unknown'}
                data-reference-font={selectedFont.id}
                className='mt-2 h-auto w-full max-w-xs rounded border border-line bg-white'
              />
            </details>
          )}
        </div>
        </div>
      </div>

      {/* 300DPI Mirrored Thermal Tattoo Stencil */}
      <div
        ref={stencilSectionRef}
        id='thermal-stencil'
        className='scroll-mt-24 mt-8 space-y-4 border-t border-brass/25 pt-6'
      >
        <div className='flex flex-wrap items-start justify-between gap-2'>
          <div>
            <span className='inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white'>
              2 · 300DPI Thermal Transfer Stencil
            </span>
            <h3 className='mt-1 text-xl font-bold text-ink dark:text-gray-100'>
              Mirrored Thermal Tattoo Stencil — SVG, PNG &amp; Printable PDF
            </h3>
            <p className='mt-1 text-xs text-gray-700 dark:text-gray-300'>
              Live black-and-white mirrored vector preview for the same tattoo text &amp; font, with Outline/Solid
              toggle, 3&quot;–6&quot; 300DPI presets and a printed physical size ruler.
            </p>
          </div>
          <span className='rounded-lg bg-parchment px-3 py-1.5 text-xs font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'>
            {hasProExports ? 'Pro Export Pass · 30-day unlimited stencil exports' : 'Preview free · Downloads need Pro Export Pass'}
          </span>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='space-y-4 lg:col-span-5'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300'>
                Stencil Ink Mode
              </p>
              <div className='mt-2 grid gap-2 sm:grid-cols-2'>
                <button
                  type='button'
                  aria-pressed={stencilMode === 'outline'}
                  onClick={() => setStencilMode('outline')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                    stencilMode === 'outline'
                      ? 'border-ink bg-ink text-white dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                      : 'border-line bg-parchment/30 text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                  }`}
                >
                  Outline Only (Thermal Transfer)
                </button>
                <button
                  type='button'
                  aria-pressed={stencilMode === 'solid'}
                  onClick={() => setStencilMode('solid')}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                    stencilMode === 'solid'
                      ? 'border-ink bg-ink text-white dark:border-[#f3f0ea] dark:bg-[#f3f0ea] dark:text-[#151412]'
                      : 'border-line bg-parchment/30 text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
                  }`}
                >
                  Solid Black Fill
                </button>
              </div>
            </div>

            <div>
              <p className='text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300'>
                Physical Width at 300DPI
              </p>
              <div className='mt-2 grid grid-cols-4 gap-2'>
                {STENCIL_WIDTH_PRESETS.map(preset => (
                  <button
                    key={preset.inches}
                    type='button'
                    aria-pressed={stencilWidth === preset.inches}
                    onClick={() => setStencilWidth(preset.inches)}
                    className={`min-h-11 rounded-lg border px-2 py-2 text-center text-xs font-semibold transition ${
                      stencilWidth === preset.inches
                        ? 'border-brass bg-brass/15 text-ink dark:text-white'
                        : 'border-line bg-parchment/30 text-muted dark:border-line-dark dark:bg-[#1c1b18] dark:text-muted-dark'
                    }`}
                  >
                    <span className='block'>{preset.label}</span>
                    <span className='block text-[10px] font-normal'>{preset.pixels}px</span>
                  </button>
                ))}
              </div>
            </div>

            <label className='flex min-h-11 cursor-pointer items-start gap-2 rounded-lg border border-brass/30 bg-parchment/40 px-3 py-2 text-xs dark:bg-[#1c1b18]'>
              <input
                type='checkbox'
                checked={stencilMirror}
                onChange={event => setStencilMirror(event.target.checked)}
                className='mt-0.5 h-4 w-4 accent-brass'
              />
              <span>
                <span className='flex items-center gap-1 font-semibold text-ink dark:text-ink-dark'>
                  <FlipHorizontal className='h-3.5 w-3.5 text-brass' /> Mirrored for Thermal Paper
                </span>
                <span className='mt-0.5 block text-[11px] text-muted dark:text-muted-dark'>
                  &ldquo;Mirrored for direct skin transfer&rdquo; — default ON for thermal transfer paper.
                </span>
              </span>
            </label>

            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={() => void handleDownloadStencilSvg()}
                className='inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/90 dark:bg-brass'
              >
                <Crown className='h-3.5 w-3.5 text-amber-300' /> Download Stencil SVG
              </button>
              <button
                type='button'
                onClick={() => void handleDownloadStencilPng()}
                className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
              >
                Download 300DPI PNG
              </button>
              <button
                type='button'
                onClick={() => void handleDownloadStencilPdf()}
                className='inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-parchment dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
              >
                Download Print PDF
              </button>
            </div>
            <p className='text-[11px] text-muted dark:text-muted-dark'>
              {hasProExports
                ? 'Pro Export Pass active for this session — clean SVG, 300DPI PNG, and exact physical-page PDF are watermark-free.'
                : 'The $4.99 Pro Export Pass unlocks clean SVG + print-ready PNG/PDF downloads. Billing is paused pending final checkout testing—preview stays free.'}
            </p>
            {stencilError && (
              <p role='alert' className='rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900'>
                {stencilError}
              </p>
            )}
          </div>

          <div className='space-y-2 lg:col-span-7'>
            <div className='flex flex-wrap items-center justify-between gap-2 text-xs'>
              <span className='font-semibold text-ink dark:text-ink-dark'>
                {stencilBuilding
                  ? 'Building 300DPI vector stencil preview...'
                  : stencilResult
                    ? `${stencilResult.widthInches}" · ${stencilResult.widthPx}×${stencilResult.heightPx}px @ 300DPI · ${stencilResult.mode === 'outline' ? 'Outline Only' : 'Solid Black Fill'} · ${stencilResult.mirror ? 'Mirrored' : 'Unmirrored'}`
                    : 'Scroll into view to build the free stencil preview'}
              </span>
              {stencilResult && (
                <span className='rounded bg-parchment px-2 py-0.5 font-mono text-[10px] text-ink dark:bg-[#1c1b18] dark:text-ink-dark'>
                  {stencilResult.rulerLabel}
                </span>
              )}
            </div>
            {stencilResult ? (
              <div
                data-testid='thermal-stencil-preview'
                className='min-h-[260px] overflow-hidden rounded-xl border border-line bg-white p-2 [&>svg]:h-auto [&>svg]:w-full dark:border-line-dark'
                dangerouslySetInnerHTML={{ __html: stencilResult.svg }}
              />
            ) : (
              <div className='flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2 text-xs text-muted dark:border-line-dark'>
                {stencilBuilding ? 'Generating vector stencil…' : '300DPI mirrored stencil preview will appear here.'}
              </div>
            )}
            <p className='text-[11px] text-muted dark:text-muted-dark'>
              Ruler included in vector paths (no &lt;text&gt; glyphs). Default: Mirrored for Thermal Paper · Mirrored for
              direct skin transfer.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
