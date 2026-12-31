'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FontPreview from './FontPreview'
import FontControls from './FontControls'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { fontOptions, studioFontVariables, type FontOption } from '@/lib/fonts'
import { downloadLicenseCertificate } from '@/lib/license-certificate'
import { clamp, escapeHtml, getExportTextColor, sanitizeHexColor } from '@/lib/sanitize'
import { downloadSvgFile, triggerDownload } from '@/lib/studio-export'
import {
  getLocalOutlineFontUrl,
  getNearestLocalFontId,
  INK_PRESETS,
  SURFACE_PRESETS,
  type CurveMode,
  type FrameMode,
  type InkPresetId,
  type SurfacePresetId,
  type TextEffectMode
} from '@/lib/studio-presets'
import { MAX_UNICODE_TEXT_LENGTH } from '@/lib/unicode-fonts'

export type FontGeneratorToolProps = {
  pageTitle: string
  pageDescription: string
  primaryKeyword: string
  secondaryKeywords?: string[]
  defaultFontId?: string
  allowedFontIds?: string[]
  sharedText?: { value: string; onChange: (text: string) => void }
  defaultSurface?: SurfacePresetId
  defaultCurve?: CurveMode
  defaultFrame?: FrameMode
  defaultEffect?: TextEffectMode
  showTattooControls?: boolean
}

const DEFAULT_EXPORT_BG_COLOR = '#f7f4eb'

export default function FontGeneratorTool({
  pageTitle,
  pageDescription,
  primaryKeyword,
  secondaryKeywords,
  defaultFontId,
  allowedFontIds,
  sharedText,
  defaultSurface = 'parchment',
  defaultCurve = 'straight',
  defaultFrame = 'none',
  defaultEffect = 'flat',
  showTattooControls = false
}: FontGeneratorToolProps) {
  const { user, hasProExports, openPaywall, saveDesign } = useUser()
  const [localText, setLocalText] = useState(
    'OldFont.net makes it simple to style your words in vintage, gothic, and typewriter fonts.'
  )
  const text = sharedText?.value ?? localText
  const setText = sharedText?.onChange ?? setLocalText

  const [customFonts, setCustomFonts] = useState<FontOption[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [isCopying, setIsCopying] = useState(false)
  const [statusNote, setStatusNote] = useState<string | null>(null)
  const [outlineRequirement, setOutlineRequirement] = useState<{
    fontLabel: string
    nearestId: string
    nearestLabel: string
  } | null>(null)
  const customFontBuffersRef = useRef<Record<string, ArrayBuffer>>({})
  const previewRef = useRef<HTMLDivElement>(null)

  const availableFonts = useMemo(() => {
    const base =
      allowedFontIds && allowedFontIds.length > 0
        ? fontOptions.filter(font => allowedFontIds.includes(font.id))
        : fontOptions
    return [...customFonts, ...base]
  }, [allowedFontIds, customFonts])

  const initialFontId = useMemo(() => {
    if (defaultFontId && availableFonts.some(f => f.id === defaultFontId)) {
      return defaultFontId
    }
    return availableFonts[0]?.id ?? fontOptions[0].id
  }, [defaultFontId, availableFonts])

  const initialSurfacePreset =
    SURFACE_PRESETS.find(s => s.id === defaultSurface) ?? SURFACE_PRESETS[0]

  const [fontId, setFontId] = useState(initialFontId)
  const [fontSize, setFontSize] = useState(36)
  const [lineHeight, setLineHeight] = useState(1.2)
  const [letterSpacing, setLetterSpacing] = useState(0)
  const [surfacePreset, setSurfacePreset] = useState<SurfacePresetId>(defaultSurface)
  const [exportBackgroundColor, setExportBackgroundColor] = useState(
    initialSurfacePreset.bg === 'transparent' ? DEFAULT_EXPORT_BG_COLOR : initialSurfacePreset.bg
  )
  const [transparentBg, setTransparentBg] = useState(defaultSurface === 'transparent')
  const [exportPadding, setExportPadding] = useState(30)
  const [inkPreset, setInkPreset] = useState<InkPresetId>('antique-ink')
  const [customInkColor, setCustomInkColor] = useState(initialSurfacePreset.defaultInk)
  const [curve, setCurve] = useState<CurveMode>(defaultCurve)
  const [frame, setFrame] = useState<FrameMode>(defaultFrame)
  const [effect, setEffect] = useState<TextEffectMode>(defaultEffect)
  const [mirror, setMirror] = useState(false)

  const selectedFont: FontOption = useMemo(
    () => availableFonts.find(option => option.id === fontId) ?? availableFonts[0],
    [fontId, availableFonts]
  )

  const safeFontSize = useMemo(() => clamp(fontSize, 12, 160), [fontSize])
  const safeLineHeight = useMemo(() => clamp(lineHeight, 1, 2), [lineHeight])
  const safeExportPadding = useMemo(() => clamp(exportPadding, 0, 100), [exportPadding])
  const safeExportBackgroundColor = useMemo(
    () => sanitizeHexColor(exportBackgroundColor, DEFAULT_EXPORT_BG_COLOR),
    [exportBackgroundColor]
  )

  const activeInkPreset = useMemo(
    () => INK_PRESETS.find(item => item.id === inkPreset),
    [inkPreset]
  )

  const resolvedInkColor =
    inkPreset === 'custom'
      ? sanitizeHexColor(customInkColor, getExportTextColor(safeExportBackgroundColor))
      : surfacePreset === 'velvet' || surfacePreset === 'chalkboard'
        ? inkPreset === 'antique-ink'
          ? '#f4ece1'
          : activeInkPreset?.color || '#f4ece1'
        : activeInkPreset?.color || getExportTextColor(safeExportBackgroundColor)

  useEffect(() => {
    setCopySuccess(false)
  }, [text, fontId, safeFontSize, safeLineHeight, safeExportBackgroundColor, safeExportPadding])

  useEffect(() => {
    if (!copySuccess) return
    const timer = window.setTimeout(() => setCopySuccess(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copySuccess])

  const handleSelectSurface = useCallback((id: SurfacePresetId) => {
    setSurfacePreset(id)
    const preset = SURFACE_PRESETS.find(s => s.id === id)
    if (!preset) return
    if (preset.id === 'transparent') {
      setTransparentBg(true)
      return
    }
    setTransparentBg(false)
    if (preset.bg !== 'transparent') {
      setExportBackgroundColor(preset.bg)
    }
  }, [])

  const handleSelectInkPreset = useCallback((id: InkPresetId) => {
    setInkPreset(id)
    const preset = INK_PRESETS.find(item => item.id === id)
    if (preset) setCustomInkColor(preset.color)
  }, [])

  const handleUploadCustomFont = useCallback(async (file: File) => {
    try {
      const familyName = `CustomFont_${Date.now().toString(36)}`
      const buffer = await file.arrayBuffer()
      customFontBuffersRef.current[familyName] = buffer.slice(0)
      const face = new FontFace(familyName, buffer)
      await face.load()
      document.fonts.add(face)
      const nextFont: FontOption = {
        id: familyName,
        label: `${file.name.replace(/\.(ttf|otf|woff2?)$/i, '')} (Uploaded)`,
        fontFamily: `"${familyName}", serif`
      }
      setCustomFonts(prev => [nextFont, ...prev])
      setFontId(nextFont.id)
      setStatusNote(`Loaded custom font: ${file.name}`)
    } catch (error) {
      console.error('Failed to load custom font:', error)
      setStatusNote('Could not load that font file. Please try a valid .ttf or .otf file.')
    }
  }, [])

  const copyHtml = useCallback(async () => {
    setIsCopying(true)
    setCopySuccess(false)
    try {
      const fontFamily = previewRef.current
        ? getComputedStyle(previewRef.current).fontFamily
        : selectedFont.fontFamily
      const html = `<span style="font-family: ${escapeHtml(fontFamily)}; font-size: ${safeFontSize}px; line-height: ${safeLineHeight}; white-space: pre-wrap; color: ${getExportTextColor(safeExportBackgroundColor)}; background-color: ${safeExportBackgroundColor}; padding: ${safeExportPadding}px;">${escapeHtml(text)}</span>`
      await navigator.clipboard.writeText(html)
      setCopySuccess(true)
    } catch (error) {
      console.error('Failed to copy HTML:', error)
      alert('Could not copy HTML. Please allow clipboard access and try again.')
    } finally {
      setIsCopying(false)
    }
  }, [selectedFont.fontFamily, safeFontSize, safeLineHeight, safeExportBackgroundColor, safeExportPadding, text])

  const resolveFontDataForOutline = useCallback(async (): Promise<ArrayBuffer | null> => {
    const customBuffer = customFontBuffersRef.current[selectedFont.id]
    if (customBuffer) return customBuffer.slice(0)
    const fontUrl = getLocalOutlineFontUrl(selectedFont.id)
    if (!fontUrl) {
      const nearestId = getNearestLocalFontId(selectedFont.id)
      const nearestFont = fontOptions.find(f => f.id === nearestId)
      setOutlineRequirement({
        fontLabel: selectedFont.label,
        nearestId,
        nearestLabel: nearestFont?.label ?? nearestId
      })
      setStatusNote(
        `True outlined vector export needs a local .ttf/.otf outline. "${selectedFont.label}" is a web-only font — switch to ${nearestFont?.label ?? nearestId} (or upload your own .ttf/.otf).`
      )
      return null
    }
    const response = await fetch(fontUrl)
    if (!response.ok) {
      setStatusNote(`Could not load the local outline file for ${selectedFont.label}. Please try again.`)
      return null
    }
    setOutlineRequirement(null)
    return await response.arrayBuffer()
  }, [selectedFont.id, selectedFont.label])

  const exportToPng = useCallback(async () => {
    if (!previewRef.current) return

    setIsExporting(true)
    try {
      const { toPng } = await import('html-to-image')
      await document.fonts.ready
      const dataUrl = await toPng(previewRef.current, {
        cacheBust: true,
        backgroundColor: safeExportBackgroundColor,
        pixelRatio: 2,
        style: {
          color: resolvedInkColor,
          padding: `${safeExportPadding}px`
        }
      })

      if (!dataUrl.startsWith('data:image/png')) throw new Error('No PNG was generated')
      triggerDownload(dataUrl, `oldfont-${selectedFont.id}-${Date.now()}.png`)
      trackFontEvent('export_png_success', selectedFont.id, 'png')
    } catch (error) {
      console.error('Failed to export PNG:', error)
      alert('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }, [resolvedInkColor, safeExportBackgroundColor, safeExportPadding, selectedFont.id])

  const exportPreviewPng = useCallback(async () => {
    setIsExporting(true)
    try {
      const fontData = await resolveFontDataForOutline()
      if (!fontData) return
      const { renderTransparentTypographyPng } = await import('@/lib/typography-png')
      const rendered = await renderTransparentTypographyPng({
        fontData,
        text,
        isPro: false,
        inkColor: resolvedInkColor,
        letterSpacing,
        lineHeight: safeLineHeight,
        curve
      })
      triggerDownload(rendered.dataUrl, `oldfont-preview-1200-${selectedFont.id}-${Date.now()}.png`)
      setStatusNote(
        `Exported ${rendered.width}x${rendered.height}px transparent preview PNG with a light watermark. Pro Export Pass unlocks watermark-free 4K (3840px).`
      )
      trackFontEvent('export_png_success', selectedFont.id, 'png')
    } catch (error) {
      console.error('Failed to export preview PNG:', error)
      setStatusNote('Preview PNG export failed. Please try again with a local TTF/OTF font.')
    } finally {
      setIsExporting(false)
    }
  }, [curve, letterSpacing, resolvedInkColor, resolveFontDataForOutline, safeLineHeight, selectedFont.id, text])

  const exportTo4kPng = useCallback(async () => {
    if (!hasProExports) {
      openPaywall('export_4k')
      return
    }
    setIsExporting(true)
    try {
      const fontData = await resolveFontDataForOutline()
      if (!fontData) return
      const { renderTransparentTypographyPng } = await import('@/lib/typography-png')
      const rendered = await renderTransparentTypographyPng({
        fontData,
        text,
        isPro: true,
        inkColor: resolvedInkColor,
        letterSpacing,
        lineHeight: safeLineHeight,
        curve
      })
      triggerDownload(rendered.dataUrl, `oldfont-4k-300dpi-${selectedFont.id}-${Date.now()}.png`)
      trackFontEvent('export_4k_success', selectedFont.id, 'png_4k')
      setStatusNote(`Exported 4K 300DPI transparent PNG (${rendered.width}x${rendered.height}px, watermark-free).`)
    } catch (error) {
      console.error('Failed to export 4K PNG:', error)
      setStatusNote('4K export failed. Please try again with a local TTF/OTF font.')
    } finally {
      setIsExporting(false)
    }
  }, [curve, hasProExports, letterSpacing, openPaywall, resolvedInkColor, resolveFontDataForOutline, safeLineHeight, selectedFont.id, text])

  const exportToSvg = useCallback(async () => {
    if (!hasProExports) {
      openPaywall('export_svg')
      return
    }

    setIsExporting(true)
    try {
      const fontData = await resolveFontDataForOutline()
      if (!fontData) return
      const { generateOutlinedSvgFromFontData } = await import('@/lib/outlined-text')
      const isStencilEffect = effect === 'tattoo-stencil'
      const isOutlineOnly = effect === 'outline-only' || isStencilEffect
      const result = await generateOutlinedSvgFromFontData(fontData, {
        text,
        fontSize: safeFontSize,
        letterSpacing,
        lineHeight: safeLineHeight,
        curve,
        padding: safeExportPadding,
        inkColor: isStencilEffect ? '#000000' : resolvedInkColor,
        outlineOnly: isOutlineOnly,
        fill: isStencilEffect ? '#ffffff' : undefined,
        strokeColor: isStencilEffect ? '#000000' : isOutlineOnly ? resolvedInkColor : 'none',
        strokeWidth: isStencilEffect ? 2.2 : isOutlineOnly ? 1.5 : 0,
        background: isStencilEffect ? '#ffffff' : transparentBg ? null : safeExportBackgroundColor,
        mirror,
        title: `${text.trim().slice(0, 48) || 'OldFont'} — outlined vector`
      })
      downloadSvgFile(
        result.svg,
        `oldfont-outlined-vector-${selectedFont.id}-${Date.now()}.svg`
      )
      trackFontEvent('export_svg_success', selectedFont.id, 'svg')
      setStatusNote(
        `Exported true outlined Vector SVG (${result.glyphCount} glyph <path> outlines, zero <text>, Cricut / Illustrator ready).`
      )
    } catch (error) {
      console.error('Failed to export SVG:', error)
      setStatusNote('Outlined SVG export failed. Please try a local .ttf/.otf font.')
    } finally {
      setIsExporting(false)
    }
  }, [
    curve,
    effect,
    hasProExports,
    letterSpacing,
    mirror,
    openPaywall,
    resolveFontDataForOutline,
    resolvedInkColor,
    safeExportBackgroundColor,
    safeExportPadding,
    safeFontSize,
    safeLineHeight,
    selectedFont.id,
    text,
    transparentBg
  ])

  const exportToStencil = useCallback(async () => {
    if (!hasProExports) {
      openPaywall('export_stencil')
      return
    }

    setIsExporting(true)
    try {
      const fontData = await resolveFontDataForOutline()
      if (!fontData) return
      const { generateThermalStencilFromFontData } = await import('@/lib/thermal-stencil')
      const result = await generateThermalStencilFromFontData(fontData, {
        text,
        widthInches: 4,
        mode: 'outline',
        mirror,
        letterSpacing,
        lineHeight: safeLineHeight,
        curve
      })
      downloadSvgFile(
        result.svg,
        `oldfont-thermal-stencil-${selectedFont.id}-${result.widthInches}in.svg`
      )
      trackFontEvent('export_stencil_success', selectedFont.id, 'stencil')
      setStatusNote(
        `Downloaded ${result.widthInches}" 300DPI thermal stencil SVG (${result.widthPx}px wide, ${result.mirror ? 'mirrored for thermal paper' : 'unmirrored'}, vector ruler included).`
      )
    } catch (error) {
      console.error('Failed to export tattoo stencil:', error)
      setStatusNote('Stencil export failed. Please try a local .ttf/.otf font.')
    } finally {
      setIsExporting(false)
    }
  }, [
    curve,
    hasProExports,
    letterSpacing,
    mirror,
    openPaywall,
    resolveFontDataForOutline,
    safeLineHeight,
    selectedFont.id,
    text
  ])

  const handleSaveDesign = useCallback(() => {
    const result = saveDesign({
      title: text.trim().slice(0, 40) || 'Untitled Vintage Design',
      toolType: primaryKeyword,
      config: {
        text,
        fontId: selectedFont.id,
        fontSize: safeFontSize,
        lineHeight: safeLineHeight,
        letterSpacing,
        exportBackgroundColor: safeExportBackgroundColor,
        curve,
        frame,
        effect
      }
    })
    if (result.ok) {
      setStatusNote('Design saved to your Studio drafts.')
    } else if (result.error) {
      setStatusNote(result.error)
    }
  }, [
    curve,
    effect,
    frame,
    letterSpacing,
    primaryKeyword,
    safeExportBackgroundColor,
    safeFontSize,
    safeLineHeight,
    saveDesign,
    selectedFont.id,
    text
  ])

  const handleDownloadLicense = useCallback(() => {
    if (!hasProExports) {
      openPaywall('commercial_license')
      return
    }
    const certId = downloadLicenseCertificate({
      holderEmail: user.email ?? undefined,
      plan: user.plan,
      designTitle: text.trim().slice(0, 60) || 'Vintage Typography Asset',
      fontName: selectedFont.label,
      fontLicense: 'SIL Open Font License / Verified Studio Commercial Grant',
      outputFormat: '4K Transparent PNG & Vector SVG'
    })
    setStatusNote(`Downloaded license certificate ${certId}.`)
  }, [hasProExports, openPaywall, selectedFont.label, text, user.email, user.plan])

  return (
    <section className={`grid gap-6 lg:grid-cols-2 ${studioFontVariables ?? ''}`}>
      <FontControls
        text={text}
        setText={setText}
        maxTextLength={sharedText ? MAX_UNICODE_TEXT_LENGTH : undefined}
        fontId={fontId}
        setFontId={setFontId}
        fontSize={fontSize}
        setFontSize={setFontSize}
        lineHeight={lineHeight}
        setLineHeight={setLineHeight}
        letterSpacing={letterSpacing}
        setLetterSpacing={setLetterSpacing}
        exportBackgroundColor={exportBackgroundColor}
        setExportBackgroundColor={setExportBackgroundColor}
        exportPadding={exportPadding}
        setExportPadding={setExportPadding}
        transparentBg={transparentBg}
        setTransparentBg={setTransparentBg}
        surfacePreset={surfacePreset}
        onSelectSurface={handleSelectSurface}
        inkPreset={inkPreset}
        onSelectInkPreset={handleSelectInkPreset}
        customInkColor={customInkColor}
        setCustomInkColor={setCustomInkColor}
        curve={curve}
        setCurve={setCurve}
        frame={frame}
        setFrame={setFrame}
        effect={effect}
        setEffect={setEffect}
        mirror={mirror}
        setMirror={setMirror}
        copySuccess={copySuccess}
        isCopying={isCopying}
        primaryKeyword={primaryKeyword}
        secondaryKeywords={secondaryKeywords}
        pageTitle={pageTitle}
        pageDescription={pageDescription}
        onCopyHtml={copyHtml}
        onExportPng={exportToPng}
        onExportPreviewPng={exportPreviewPng}
        onExport4kPng={exportTo4kPng}
        onExportSvg={exportToSvg}
        onExportStencil={exportToStencil}
        onSaveDesign={handleSaveDesign}
        onDownloadLicense={handleDownloadLicense}
        onUploadCustomFont={handleUploadCustomFont}
        isExporting={isExporting}
        hasProExports={hasProExports}
        selectedFont={selectedFont}
        availableFonts={availableFonts}
        statusNote={statusNote}
        showTattooControls={showTattooControls}
      />
      <FontPreview
        ref={previewRef}
        text={text}
        selectedFont={selectedFont}
        fontSize={safeFontSize}
        lineHeight={safeLineHeight}
        letterSpacing={letterSpacing}
        exportBackgroundColor={safeExportBackgroundColor}
        exportPadding={safeExportPadding}
        transparentBg={transparentBg}
        inkColor={resolvedInkColor}
        gradientStops={inkPreset === 'custom' ? undefined : activeInkPreset?.gradientStops}
        curve={curve}
        frame={frame}
        effect={effect}
        mirror={mirror}
      />
      {outlineRequirement && (
        <div
          role='status'
          className='rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 lg:col-span-2'
        >
          <p className='font-semibold'>
            True outlined vector export needs a local .ttf/.otf font outline
          </p>
          <p className='mt-1 leading-relaxed'>
            &ldquo;{outlineRequirement.fontLabel}&rdquo; is a web-only Google/system font, so its
            glyph outlines cannot be read for true &lt;path&gt; conversion (we never export fake
            &lt;text&gt; as outlined vector). Switch to the nearest local outline-able font, or upload
            your own .ttf/.otf.
          </p>
          <button
            type='button'
            onClick={() => {
              setFontId(outlineRequirement.nearestId)
              setOutlineRequirement(null)
              setStatusNote(`Switched to local outline-able font: ${outlineRequirement.nearestLabel}.`)
            }}
            className='mt-3 inline-flex min-h-11 items-center rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            Switch to {outlineRequirement.nearestLabel} (local outline-able) →
          </button>
        </div>
      )}
    </section>
  )
}
