import { useState, type Dispatch, type SetStateAction } from 'react'
import Link from 'next/link'
import { Bookmark, Crown, FileCheck2, Sparkles, Upload } from 'lucide-react'
import type { FontOption } from '@/lib/fonts'
import {
  CURVE_OPTIONS,
  EFFECT_OPTIONS,
  FONT_CATEGORIES_BY_ID,
  FRAME_OPTIONS,
  INK_PRESETS,
  SURFACE_PRESETS,
  type CurveMode,
  type FontCategory,
  type FrameMode,
  type InkPresetId,
  type SurfacePresetId,
  type TextEffectMode
} from '@/lib/studio-presets'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'

export type FontControlsProps = {
  text: string
  setText: (text: string) => void
  maxTextLength?: number
  fontId: string
  setFontId: Dispatch<SetStateAction<string>>
  fontSize: number
  setFontSize: Dispatch<SetStateAction<number>>
  lineHeight: number
  setLineHeight: Dispatch<SetStateAction<number>>
  letterSpacing: number
  setLetterSpacing: Dispatch<SetStateAction<number>>
  exportBackgroundColor: string
  setExportBackgroundColor: Dispatch<SetStateAction<string>>
  exportPadding: number
  setExportPadding: Dispatch<SetStateAction<number>>
  transparentBg: boolean
  setTransparentBg: Dispatch<SetStateAction<boolean>>
  surfacePreset: SurfacePresetId
  onSelectSurface: (id: SurfacePresetId) => void
  inkPreset: InkPresetId
  onSelectInkPreset: (id: InkPresetId) => void
  customInkColor: string
  setCustomInkColor: Dispatch<SetStateAction<string>>
  curve: CurveMode
  setCurve: Dispatch<SetStateAction<CurveMode>>
  frame: FrameMode
  setFrame: Dispatch<SetStateAction<FrameMode>>
  effect: TextEffectMode
  setEffect: Dispatch<SetStateAction<TextEffectMode>>
  mirror: boolean
  setMirror: Dispatch<SetStateAction<boolean>>
  copySuccess: boolean
  isCopying: boolean
  primaryKeyword: string
  secondaryKeywords?: string[]
  pageTitle: string
  pageDescription: string
  onCopyHtml: () => Promise<void>
  onExportPng: () => void
  onExportPreviewPng: () => void
  onExport4kPng: () => void
  onExportSvg: () => void
  onExportStencil: () => void
  onSaveDesign: () => void
  onDownloadLicense: () => void
  onUploadCustomFont: (file: File) => void
  isExporting: boolean
  hasProExports: boolean
  selectedFont: FontOption
  availableFonts: FontOption[]
  statusNote: string | null
  showTattooControls?: boolean
}

type StudioTab = 'type' | 'style' | 'surface'

export default function FontControls({
  text,
  setText,
  maxTextLength,
  fontId,
  setFontId,
  fontSize,
  setFontSize,
  lineHeight,
  setLineHeight,
  letterSpacing,
  setLetterSpacing,
  exportBackgroundColor,
  setExportBackgroundColor,
  exportPadding,
  setExportPadding,
  transparentBg,
  setTransparentBg,
  surfacePreset,
  onSelectSurface,
  inkPreset,
  onSelectInkPreset,
  customInkColor,
  setCustomInkColor,
  curve,
  setCurve,
  frame,
  setFrame,
  effect,
  setEffect,
  mirror,
  setMirror,
  copySuccess,
  isCopying,
  primaryKeyword,
  pageTitle,
  pageDescription,
  onCopyHtml,
  onExportPng,
  onExportPreviewPng,
  onExport4kPng,
  onExportSvg,
  onExportStencil,
  onSaveDesign,
  onDownloadLicense,
  onUploadCustomFont,
  isExporting,
  hasProExports,
  selectedFont,
  availableFonts,
  statusNote,
  showTattooControls = false
}: FontControlsProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('type')
  const [fontCategory, setFontCategory] = useState<FontCategory>('all')

  const filteredFonts = availableFonts.filter(font => {
    if (fontCategory === 'all') return true
    if (font.id === fontId) return true
    const cats = FONT_CATEGORIES_BY_ID[font.id] ?? ['vintage']
    return cats.includes(fontCategory)
  })

  const handleNumber = (value: string, setter: (num: number) => void) => {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) setter(parsed)
  }

  return (
    <fieldset
      disabled={isExporting || isCopying}
      className='min-w-0 rounded-lg border border-brass/30 bg-white p-3 shadow-soft sm:p-4'
    >
      <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4'>
        <div className='min-w-0 flex-1'>
          <p className='text-sm font-semibold text-ink'>{pageTitle}</p>
          <p className='text-xs text-gray-600'>{pageDescription}</p>
        </div>
        <span className='hidden rounded-full bg-parchment px-3 py-1 text-[11px] uppercase tracking-wide text-gray-600 sm:inline-block'>
          {primaryKeyword}
        </span>
      </div>

      {/* Studio Tabs */}
      <div className='mt-3 flex flex-wrap gap-1.5 border-b border-line pb-2.5 dark:border-line-dark'>
        {[
          { id: 'type', label: '1. Font & Size' },
          { id: 'style', label: '2. Ink, Curve & Effect' },
          { id: 'surface', label: '3. Paper & Frame' }
        ].map(tab => (
          <button
            key={tab.id}
            type='button'
            onClick={() => setActiveTab(tab.id as StudioTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
              activeTab === tab.id
                ? 'bg-ink text-[#FAF8F4] shadow-sm dark:bg-[#f3f0ea] dark:text-[#151412]'
                : 'bg-parchment text-ink hover:bg-paper-subtle dark:bg-[#1c1b18] dark:text-ink-dark'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className='mt-4 space-y-4'>
        <div className='space-y-2'>
          <label className='block text-sm font-medium text-ink' htmlFor='text-input'>
            Your text
          </label>
          <Textarea
            id='text-input'
            aria-label={`${primaryKeyword} input`}
            value={text}
            maxLength={maxTextLength}
            onChange={event => setText(event.target.value)}
            rows={2}
            className='text-base'
          />
        </div>

        {activeTab === 'type' && (
          <div className='space-y-4'>
            {availableFonts.length > 10 && (
              <div className='flex flex-wrap gap-1'>
                {(
                  [
                    ['all', 'All'],
                    ['gothic', 'Gothic'],
                    ['tattoo', 'Tattoo'],
                    ['vintage', 'Vintage'],
                    ['calligraphy', 'Script'],
                    ['typewriter', 'Typewriter'],
                    ['western', 'Western'],
                    ['retro', 'Retro']
                  ] as [FontCategory, string][]
                ).map(([cat, label]) => (
                  <button
                    key={cat}
                    type='button'
                    onClick={() => setFontCategory(cat)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                      fontCategory === cat
                        ? 'bg-ink text-white'
                        : 'border border-brass/30 bg-parchment/40 text-ink hover:border-brass'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <div className='grid gap-3 sm:grid-cols-2 sm:gap-4'>
              <div className='space-y-2'>
                <label className='block text-sm font-medium text-ink' htmlFor='font-select'>
                  Choose font
                </label>
                <Select
                  id='font-select'
                  value={fontId}
                  onChange={event => setFontId(event.target.value)}
                  aria-label='Select old font'
                  className='text-base'
                >
                  {filteredFonts.map(option => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className='space-y-2'>
                <label className='block text-sm font-medium text-ink' htmlFor='font-size'>
                  Font size (px)
                </label>
                <Input
                  id='font-size'
                  type='number'
                  min={12}
                  max={160}
                  value={fontSize}
                  onChange={event => handleNumber(event.target.value, setFontSize)}
                  className='text-base'
                />
              </div>
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-1'>
                <label className='block text-xs font-medium text-ink' htmlFor='line-height'>
                  Line height: {lineHeight.toFixed(2)}
                </label>
                <input
                  id='line-height'
                  type='range'
                  min={1}
                  max={2}
                  step={0.05}
                  value={lineHeight}
                  onChange={event => handleNumber(event.target.value, setLineHeight)}
                  className='h-2 w-full cursor-pointer accent-brass'
                />
              </div>
              <div className='space-y-1'>
                <label className='block text-xs font-medium text-ink' htmlFor='letter-spacing'>
                  Letter spacing: {letterSpacing}px
                </label>
                <input
                  id='letter-spacing'
                  type='range'
                  min={-2}
                  max={18}
                  step={1}
                  value={letterSpacing}
                  onChange={event => handleNumber(event.target.value, setLetterSpacing)}
                  className='h-2 w-full cursor-pointer accent-brass'
                />
              </div>
            </div>

            <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-brass/40 bg-parchment/40 px-3 py-2 text-xs'>
              <span className='text-gray-700'>Have your own .TTF / .OTF font file?</span>
              <label className='inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-semibold text-ink shadow-sm hover:bg-brass/10'>
                <Upload className='h-3.5 w-3.5 text-brass' />
                Upload Font
                <input
                  type='file'
                  accept='.ttf,.otf,.woff,.woff2'
                  className='sr-only'
                  onChange={event => {
                    const file = event.target.files?.[0]
                    if (file) onUploadCustomFont(file)
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className='space-y-4'>
            <div className='space-y-1.5'>
              <p className='text-xs font-semibold text-ink'>Ink &amp; Foil Finish</p>
              <div className='flex flex-wrap gap-1.5'>
                {INK_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type='button'
                    onClick={() => onSelectInkPreset(preset.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                      inkPreset === preset.id ? 'border-brass bg-brass/15 font-semibold' : 'border-brass/25 bg-white'
                    }`}
                  >
                    <span
                      className='h-3 w-3 rounded-full border border-black/20'
                      style={{ backgroundColor: preset.color }}
                    />
                    {preset.label}
                  </button>
                ))}
                <label className='inline-flex cursor-pointer items-center gap-1 rounded-md border border-brass/25 bg-white px-2 py-1 text-xs'>
                  <span>Custom:</span>
                  <input
                    type='color'
                    value={customInkColor}
                    onChange={event => {
                      onSelectInkPreset('custom')
                      setCustomInkColor(event.target.value)
                    }}
                    className='h-4 w-5 cursor-pointer border-0 p-0'
                  />
                </label>
              </div>
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <label className='block text-xs font-semibold text-ink' htmlFor='curve-select'>
                  Arc / Layout Path
                </label>
                <Select
                  id='curve-select'
                  value={curve}
                  onChange={e => setCurve(e.target.value as CurveMode)}
                  className='text-xs'
                >
                  {CURVE_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className='space-y-1.5'>
                <label className='block text-xs font-semibold text-ink' htmlFor='effect-select'>
                  Typography Effect
                </label>
                <Select
                  id='effect-select'
                  value={effect}
                  onChange={e => setEffect(e.target.value as TextEffectMode)}
                  className='text-xs'
                >
                  {EFFECT_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {(showTattooControls || effect === 'tattoo-stencil') && (
              <label className='flex items-center gap-2 rounded-md border border-brass/30 bg-parchment/40 px-3 py-2 text-xs font-medium text-ink'>
                <input
                  type='checkbox'
                  checked={mirror}
                  onChange={e => setMirror(e.target.checked)}
                  className='h-4 w-4 accent-brass'
                />
                Mirror flip horizontally (for tattoo thermal transfer paper)
              </label>
            )}
          </div>
        )}

        {activeTab === 'surface' && (
          <div className='space-y-4'>
            <div className='space-y-1.5'>
              <p className='text-xs font-semibold text-ink'>Surface Preset</p>
              <div className='flex flex-wrap gap-1.5'>
                {SURFACE_PRESETS.filter(p => p.id !== 'custom').map(preset => (
                  <button
                    key={preset.id}
                    type='button'
                    onClick={() => onSelectSurface(preset.id)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      surfacePreset === preset.id ? 'border-brass bg-brass/15 font-semibold' : 'border-brass/25 bg-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className='grid gap-3 sm:grid-cols-3'>
              <div className='space-y-1'>
                <label className='block text-xs font-medium text-ink' htmlFor='bg-color'>
                  Background
                </label>
                <div className='flex items-center gap-1.5'>
                  <input
                    id='bg-color'
                    type='color'
                    value={exportBackgroundColor}
                    onChange={event => {
                      onSelectSurface('custom')
                      setExportBackgroundColor(event.target.value)
                    }}
                    className='h-8 w-10 cursor-pointer rounded border border-gray-300 p-0.5'
                  />
                  <Input
                    type='text'
                    value={exportBackgroundColor}
                    onChange={event => {
                      onSelectSurface('custom')
                      setExportBackgroundColor(event.target.value)
                    }}
                    className='flex-1 text-xs'
                    placeholder='#f7f4eb'
                  />
                </div>
              </div>
              <div className='space-y-1'>
                <label className='block text-xs font-medium text-ink' htmlFor='padding'>
                  Padding (px)
                </label>
                <Input
                  id='padding'
                  type='number'
                  min={0}
                  max={100}
                  value={exportPadding}
                  onChange={event => handleNumber(event.target.value, setExportPadding)}
                  className='text-xs'
                />
              </div>
              <div className='space-y-1'>
                <label className='block text-xs font-medium text-ink' htmlFor='frame-select'>
                  Frame
                </label>
                <Select
                  id='frame-select'
                  value={frame}
                  onChange={e => setFrame(e.target.value as FrameMode)}
                  className='text-xs'
                >
                  {FRAME_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <label className='flex items-center gap-2 text-xs font-medium text-ink'>
              <input
                type='checkbox'
                checked={transparentBg}
                onChange={e => setTransparentBg(e.target.checked)}
                className='h-4 w-4 accent-brass'
              />
              Preview with transparent alpha checkerboard (4K 300DPI export requires the Pro Export Pass)
            </label>
          </div>
        )}

        {/* Export & Monetization Action Bar */}
        <div className='space-y-2.5 border-t border-brass/20 pt-3 relative'>
          <div className='grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2'>
            <Button
              type='button'
              onClick={onExportPng}
              aria-label='Export as PNG'
              disabled={isExporting}
              className='w-full justify-center sm:w-auto'
            >
              {isExporting ? 'Exporting...' : 'Export PNG (Free)'}
            </Button>

            <button
              type='button'
              onClick={onExportPreviewPng}
              disabled={isExporting}
              className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink active:scale-[0.98] dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <span>PNG Preview 1200px (Free)</span>
            </button>

            <button
              type='button'
              onClick={onExport4kPng}
              disabled={isExporting}
              className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-parchment px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink active:scale-[0.98] dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <Crown className='h-3.5 w-3.5 text-brass' />
              <span>{hasProExports ? '4K Transparent PNG (3840px)' : '4K Transparent + Outlined SVG (Pro)'}</span>
            </button>

            <button
              type='button'
              onClick={onExportSvg}
              disabled={isExporting}
              className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-parchment px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink active:scale-[0.98] dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
            >
              <Sparkles className='h-3.5 w-3.5 text-brass' />
              <span>{hasProExports ? 'Outlined Vector SVG' : 'Outlined Vector SVG (Pro)'}</span>
            </button>

            {showTattooControls && (
              <button
                type='button'
                onClick={onExportStencil}
                disabled={isExporting}
                className='inline-flex items-center justify-center gap-1.5 rounded-md border border-ink/30 bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-parchment'
              >
                <span>Tattoo Stencil</span>
              </button>
            )}

            <button
              type='button'
              onClick={onCopyHtml}
              disabled={isCopying || !text.trim()}
              aria-label='Copy HTML'
              className='inline-flex items-center justify-center gap-1.5 rounded-md border border-brass/40 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-parchment/50 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <span>{isCopying ? 'Copying...' : 'Copy HTML'}</span>
            </button>
          </div>

          <div className='flex flex-wrap items-center gap-3 text-xs'>
            <button
              type='button'
              onClick={onSaveDesign}
              className='inline-flex items-center gap-1 font-medium text-gray-700 hover:text-brass'
            >
              <Bookmark className='h-3.5 w-3.5' /> Save Draft
            </button>
            <button
              type='button'
              onClick={onDownloadLicense}
              className='inline-flex items-center gap-1 font-medium text-gray-700 hover:text-brass'
            >
              <FileCheck2 className='h-3.5 w-3.5' /> Commercial / POD Certificate
            </button>
            <Link
              href='/ai-font-generator'
              className='inline-flex items-center gap-1 font-semibold text-brass underline underline-offset-4'
            >
              <Sparkles className='h-3.5 w-3.5' /> Render AI Gold / Wood / Chrome →
            </Link>
          </div>

          {copySuccess && (
            <div role='status' className='inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700'>
              HTML copied!
            </div>
          )}

          {statusNote && (
            <p role='status' className='rounded-md bg-parchment px-3 py-1.5 text-xs font-medium text-ink'>
              {statusNote}
            </p>
          )}
        </div>

        <div className='rounded-md bg-parchment/50 p-3 text-xs text-gray-700'>
          <p className='font-semibold text-ink'>Preview settings</p>
          <p className='break-words'>Font: {selectedFont.label}</p>
          <p>
            Size: {fontSize}px · Line height: {lineHeight.toFixed(2)} · Spacing: {letterSpacing}px
          </p>
        </div>
      </div>
    </fieldset>
  )
}
