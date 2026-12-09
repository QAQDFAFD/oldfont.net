'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FontPreview from './FontPreview'
import FontControls from './FontControls'
import { useUser } from '@/components/providers/UserProvider'
import { trackFontEvent } from '@/lib/analytics'
import { fontOptions, studioFontVariables, type FontOption } from '@/lib/fonts'
import { downloadLicenseCertificate } from '@/lib/license-certificate'
import { clamp, escapeHtml, getExportTextColor, sanitizeHexColor } from '@/lib/sanitize'
import { downloadSvgFile, generateVectorSvgString, triggerDownload } from '@/lib/studio-export'
import {
  INK_PRESETS,
  LOCAL_FONT_FILE_BY_ID,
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

  const exportTo4kPng = useCallback(async () => {
    if (!hasProExports) {
      openPaywall('export_4k')
      return
    }
    if (!previewRef.current) return

    setIsExporting(true)
    try {
      const { toPng } = await import('html-to-image')
      await document.fonts.ready
      const dataUrl = await toPng(previewRef.current, {
        cacheBust: true,
        backgroundColor: transparentBg ? undefined : safeExportBackgroundColor,
        pixelRatio: 4,
        style: {
          color: resolvedInkColor,
          padding: `${safeExportPadding}px`
        }
      })

      if (!dataUrl.startsWith('data:image/png')) throw new Error('No 4K PNG was generated')
      triggerDownload(dataUrl, `oldfont-4k-${selectedFont.id}-${Date.now()}.png`)
      trackFontEvent('export_4k_success', selectedFont.id, 'png_4k')
      setStatusNote('Exported 4K Ultra-HD PNG.')
    } catch (error) {
      console.error('Failed to export 4K PNG:', error)
      setStatusNote('4K export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }, [hasProExports, openPaywall, resolvedInkColor, safeExportBackgroundColor, safeExportPadding, selectedFont.id, transparentBg])

  const exportToSvg = useCallback(async () => {
    if (!hasProExports) {
      openPaywall('export_svg')
      return
    }

    setIsExporting(true)
    try {
      const localFile = LOCAL_FONT_FILE_BY_ID[selectedFont.id]
      const { svg, outlined } = await generateVectorSvgString({
        text,
        fontFamily: selectedFont.fontFamily,
        fontUrl: localFile ? `/fonts/${localFile}` : undefined,
        fontSize: safeFontSize,
        letterSpacing,
        lineHeight: safeLineHeight,
        inkColor: resolvedInkColor,
        gradientStops: activeInkPreset?.gradientStops,
        backgroundColor: safeExportBackgroundColor,
        transparent: transparentBg,
        padding: safeExportPadding,
        curve,
        frame,
        effect,
        mirror
      })
      downloadSvgFile(svg, `oldfont-vector-${selectedFont.id}-${Date.now()}.svg`)
      trackFontEvent('export_svg_success', selectedFont.id, 'svg')
      setStatusNote(
        outlined
          ? 'Exported outlined Vector SVG (font-independent paths for Cricut & Illustrator).'
          : 'Exported Vector SVG artwork.'
      )
    } catch (error) {
      console.error('Failed to export SVG:', error)
      setStatusNote('SVG export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }, [
    activeInkPreset?.gradientStops,
    curve,
    effect,
    frame,
    hasProExports,
    letterSpacing,
    mirror,
    openPaywall,
    resolvedInkColor,
    safeExportBackgroundColor,
    safeExportPadding,
    safeFontSize,
    safeLineHeight,
    selectedFont.fontFamily,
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
      const localFile = LOCAL_FONT_FILE_BY_ID[selectedFont.id]
      const { svg } = await generateVectorSvgString({
        text,
        fontFamily: selectedFont.fontFamily,
        fontUrl: localFile ? `/fonts/${localFile}` : undefined,
        fontSize: safeFontSize,
        letterSpacing,
        lineHeight: safeLineHeight,
        inkColor: '#000000',
        strokeColor: '#000000',
        strokeWidth: 2,
        backgroundColor: '#ffffff',
        transparent: false,
        padding: safeExportPadding,
        curve,
        frame: 'none',
        effect: 'tattoo-stencil',
        mirror
      })
      downloadSvgFile(svg, `oldfont-tattoo-stencil-${selectedFont.id}.svg`)
      trackFontEvent('export_stencil_success', selectedFont.id, 'stencil')
      setStatusNote('Downloaded high-contrast Tattoo Stencil SVG.')
    } catch (error) {
      console.error('Failed to export tattoo stencil:', error)
      setStatusNote('Stencil export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }, [
    curve,
    hasProExports,
    letterSpacing,
    mirror,
    openPaywall,
    safeExportPadding,
    safeFontSize,
    safeLineHeight,
    selectedFont.fontFamily,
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
    </section>
  )
}
