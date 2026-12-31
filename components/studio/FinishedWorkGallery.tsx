import Link from 'next/link'

export type StudioGalleryId =
  | 'gold-foil'
  | 'liquid-chrome'
  | 'outlined-svg'
  | 'forearm-tryon'
  | 'thermal-stencil'
  | 'distressed-print'
  | 'wax-seal'

export type StudioGalleryItem = {
  id: StudioGalleryId
  src: string
  width: number
  height: number
  label: string
  sublabel: string
  alt: string
}

export const STUDIO_GALLERY_ITEMS: Record<StudioGalleryId, StudioGalleryItem> = {
  'gold-foil': {
    id: 'gold-foil',
    src: '/samples/gold-foil-3d.webp',
    width: 640,
    height: 400,
    label: '3D Antique Gold Foil',
    sublabel: 'Gemini material render',
    alt: '3D antique gold foil lettering sample'
  },
  'liquid-chrome': {
    id: 'liquid-chrome',
    src: '/samples/liquid-chrome.webp',
    width: 640,
    height: 400,
    label: 'Liquid Chrome',
    sublabel: 'Y2K chrome metal',
    alt: 'Liquid chrome metal lettering sample'
  },
  'outlined-svg': {
    id: 'outlined-svg',
    src: '/samples/outlined-vector.svg.webp',
    width: 640,
    height: 400,
    label: 'Outlined Vector SVG',
    sublabel: 'opentype.js true <path>',
    alt: 'True outlined vector SVG lettering sample'
  },
  'forearm-tryon': {
    id: 'forearm-tryon',
    src: '/samples/tattoo-forearm-tryon.webp',
    width: 640,
    height: 400,
    label: 'AI Forearm Try-On',
    sublabel: 'Real skin ink preview',
    alt: 'AI tattoo try-on on a forearm sample'
  },
  'thermal-stencil': {
    id: 'thermal-stencil',
    src: '/samples/thermal-stencil.webp',
    width: 640,
    height: 400,
    label: 'Mirrored Thermal Stencil',
    sublabel: '300DPI PDF & SVG',
    alt: 'Mirrored 300DPI thermal tattoo stencil sample'
  },
  'distressed-print': {
    id: 'distressed-print',
    src: '/samples/distressed-vintage-print.webp',
    width: 640,
    height: 400,
    label: 'Distressed Vintage Print',
    sublabel: 'T-shirt / POD texture',
    alt: 'Distressed vintage print lettering sample'
  },
  'wax-seal': {
    id: 'wax-seal',
    src: '/samples/wax-seal-parchment.webp',
    width: 640,
    height: 400,
    label: 'Wax Seal & Parchment',
    sublabel: 'Heritage seal craft',
    alt: 'Wax seal and parchment lettering sample'
  }
}

const DEFAULT_STRIP: StudioGalleryId[] = [
  'gold-foil',
  'liquid-chrome',
  'outlined-svg',
  'forearm-tryon',
  'thermal-stencil'
]

const TATTOO_STRIP: StudioGalleryId[] = [
  'forearm-tryon',
  'thermal-stencil',
  'gold-foil',
  'outlined-svg',
  'liquid-chrome'
]

export function FinishedWorkGallery({
  ids,
  variant = 'default',
  showStudioLink = true
}: {
  ids?: StudioGalleryId[]
  variant?: 'default' | 'tattoo'
  showStudioLink?: boolean
}) {
  const list = (ids ?? (variant === 'tattoo' ? TATTOO_STRIP : DEFAULT_STRIP)).map(
    id => STUDIO_GALLERY_ITEMS[id]
  )
  return (
    <section
      aria-label='Finished work capability gallery'
      data-testid='finished-work-gallery'
      className='rounded-2xl border border-line bg-white/90 p-3 shadow-soft dark:border-line-dark dark:bg-paper-dark sm:p-4'
    >
      <div className='mb-2.5 flex flex-wrap items-center justify-between gap-1.5'>
        <p className='font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-brass'>
          Finished Work · What You Can Export Here
        </p>
        {showStudioLink && (
          <Link
            href='/ai-font-generator'
            className='text-[11px] font-semibold text-ink underline decoration-brass/60 underline-offset-4 hover:text-brass dark:text-ink-dark'
          >
            Open Pro Material Studio →
          </Link>
        )}
      </div>
      <ul className='grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5'>
        {list.map(item => (
          <li key={item.id}>
            <figure className='overflow-hidden rounded-xl border border-line bg-parchment/40 dark:border-line-dark dark:bg-[#1c1b18]'>
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading='lazy'
                decoding='async'
                className='block aspect-[16/10] h-auto w-full object-cover'
              />
              <figcaption className='px-2 py-1.5'>
                <span className='block truncate text-[11px] font-semibold leading-tight text-ink dark:text-ink-dark'>
                  {item.label}
                </span>
                <span className='block truncate text-[10px] leading-tight text-muted dark:text-muted-dark'>
                  {item.sublabel}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FinishedWorkGallery
