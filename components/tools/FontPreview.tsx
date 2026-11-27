import { forwardRef, useId } from 'react'
import clsx from 'clsx'
import { getExportTextColor } from '@/lib/sanitize'
import type { FontOption } from '@/lib/fonts'
import type { CurveMode, FrameMode, TextEffectMode } from '@/lib/studio-presets'

export type FontPreviewProps = {
  text: string
  selectedFont: FontOption
  fontSize: number
  lineHeight: number
  letterSpacing?: number
  exportBackgroundColor: string
  exportPadding: number
  transparentBg?: boolean
  inkColor?: string
  gradientStops?: [string, string, string]
  curve?: CurveMode
  frame?: FrameMode
  effect?: TextEffectMode
  mirror?: boolean
}

const CHECKER_STYLE = {
  backgroundImage:
    'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0'
}

const FontPreview = forwardRef<HTMLDivElement, FontPreviewProps>(
  (
    {
      text,
      selectedFont,
      fontSize,
      lineHeight,
      letterSpacing = 0,
      exportBackgroundColor,
      exportPadding,
      transparentBg = false,
      inkColor,
      gradientStops,
      curve = 'straight',
      frame = 'none',
      effect = 'flat',
      mirror = false
    },
    ref
  ) => {
    const gradId = useId().replace(/:/g, '')
    const isStencil = effect === 'tattoo-stencil'
    const autoTextColor = getExportTextColor(exportBackgroundColor)
    const resolvedColor = isStencil
      ? '#000000'
      : inkColor || (transparentBg ? '#1f2937' : autoTextColor)

    const effectiveBg = isStencil ? '#ffffff' : transparentBg ? 'transparent' : exportBackgroundColor

    const textShadow =
      effect === 'vintage-shadow'
        ? '3px 3px 0px rgba(31, 41, 55, 0.25)'
        : effect === 'retro-3d'
          ? '1px 1px 0px rgba(0,0,0,0.35), 2px 2px 0px rgba(0,0,0,0.28), 3px 3px 0px rgba(0,0,0,0.2), 4px 4px 0px rgba(0,0,0,0.14)'
          : effect === 'letterpress'
            ? '0px 1px 0px rgba(255,255,255,0.45), 0px -1px 0px rgba(0,0,0,0.25)'
            : undefined

    const frameClasses = clsx(
      'relative transition-all',
      frame === 'vintage-flourish' && 'rounded-xl ring-2 ring-inset ring-brass/70',
      frame === 'gothic-border' && 'border-4 border-double border-current',
      frame === 'wanted-poster' && 'border-4 border-amber-900/70',
      frame === 'stamp-circle' && 'rounded-full border-4 border-double border-current',
      frame === 'tattoo-ribbon' && 'border-y-2 border-current',
      frame === 'win95-window' && 'border-2 border-white shadow-[inset_-2px_-2px_0_#404040,inset_2px_2px_0_#dfdfdf]'
    )

    const displayString =
      text || 'OldFont.net – type your text to preview old English, gothic, and typewriter styles.'

    const useCurvedSvg = curve !== 'straight'

    return (
      <div className='rounded-2xl border border-line bg-white p-3.5 shadow-soft sm:p-4 dark:border-line-dark dark:bg-paper-dark'>
        <div className='flex items-center justify-between'>
          <p className='font-mono text-[11px] uppercase tracking-[0.12em] text-muted dark:text-muted-dark'>
            Live Studio Preview {transparentBg && !isStencil ? '· Transparent Alpha' : ''}
            {isStencil ? '· Tattoo Thermal Stencil' : ''}
          </p>
          <p className='font-mono text-[11px] text-muted dark:text-muted-dark'>
            {fontSize}px · {lineHeight.toFixed(1)} {mirror ? '· Mirrored' : ''}
          </p>
        </div>

        <div
          className='mt-2.5 overflow-hidden rounded-xl border border-line dark:border-line-dark'
          style={transparentBg && !isStencil ? CHECKER_STYLE : undefined}
        >
          {frame === 'win95-window' && (
            <div className='flex items-center justify-between bg-[#000080] px-2.5 py-1 text-xs font-bold text-white'>
              <span>OldFont95.exe</span>
              <span className='rounded-sm bg-[#c0c0c0] px-1.5 text-[10px] text-black'>×</span>
            </div>
          )}

          <div
            ref={ref}
            className={clsx(
              'min-h-[140px] overflow-x-auto whitespace-pre-wrap break-words sm:min-h-[180px]',
              frameClasses
            )}
            style={{
              fontFamily: selectedFont.fontFamily,
              fontSize: `clamp(16px, ${fontSize}px, min(${fontSize}px, 12vw))`,
              lineHeight,
              letterSpacing: `${letterSpacing}px`,
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              backgroundColor: effectiveBg,
              color: effect === 'outline-only' || isStencil ? 'transparent' : resolvedColor,
              WebkitTextStroke:
                effect === 'outline-only'
                  ? `1.5px ${resolvedColor}`
                  : isStencil
                    ? '2px #000000'
                    : undefined,
              textShadow,
              padding: `${exportPadding}px`,
              transform: mirror ? 'scaleX(-1)' : undefined,
              ...(gradientStops && effect !== 'outline-only' && !isStencil
                ? {
                    backgroundImage: `linear-gradient(135deg, ${gradientStops[0]}, ${gradientStops[1]}, ${gradientStops[2]})`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent'
                  }
                : {})
            }}
          >
            {useCurvedSvg ? (
              <svg
                viewBox='0 0 600 220'
                className='mx-auto h-44 w-full max-w-[600px]'
                aria-label={displayString}
              >
                <defs>
                  {gradientStops && (
                    <linearGradient id={`prevGrad-${gradId}`} x1='0%' y1='0%' x2='100%' y2='100%'>
                      <stop offset='0%' stopColor={gradientStops[0]} />
                      <stop offset='50%' stopColor={gradientStops[1]} />
                      <stop offset='100%' stopColor={gradientStops[2]} />
                    </linearGradient>
                  )}
                  <path
                    id={`prevCurve-${gradId}`}
                    d={
                      curve === 'arch-down'
                        ? 'M 40 70 Q 300 200 560 70'
                        : curve === 'wave'
                          ? 'M 40 120 C 200 35, 400 205, 560 120'
                          : curve === 'circle-badge'
                            ? 'M 130 150 A 170 125 0 1 1 470 150'
                            : 'M 40 160 Q 300 35 560 160'
                    }
                  />
                </defs>
                <text
                  textAnchor='middle'
                  style={{
                    fontFamily: selectedFont.fontFamily,
                    fontSize: `${Math.min(fontSize, 56)}px`,
                    letterSpacing: `${letterSpacing}px`
                  }}
                  fill={
                    effect === 'outline-only' || isStencil
                      ? 'none'
                      : gradientStops
                        ? `url(#prevGrad-${gradId})`
                        : resolvedColor
                  }
                  stroke={isStencil ? '#000000' : effect === 'outline-only' ? resolvedColor : 'none'}
                  strokeWidth={isStencil ? 2 : effect === 'outline-only' ? 1.5 : 0}
                >
                  <textPath href={`#prevCurve-${gradId}`} startOffset='50%'>
                    {displayString.replace(/\s+/g, ' ')}
                  </textPath>
                </text>
              </svg>
            ) : (
              displayString
            )}
          </div>
        </div>
      </div>
    )
  }
)

FontPreview.displayName = 'FontPreview'

export default FontPreview
