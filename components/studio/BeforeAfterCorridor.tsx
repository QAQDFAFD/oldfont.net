import Link from 'next/link'

const PAIRS = [
  {
    id: 'gold',
    text: 'OldFont',
    beforeSrc: '/samples/before-glyph-oldfont.webp',
    beforeAlt: 'Deterministic white-on-black OldFont glyph reference',
    afterSrc: '/samples/gold-foil-3d.webp',
    afterAlt: 'Antique Gold Foil 3D material render for OldFont',
    finish: 'Antique Gold Foil 3D'
  },
  {
    id: 'silver',
    text: 'Loyalty',
    beforeSrc: '/samples/before-glyph-loyalty.webp',
    beforeAlt: 'Deterministic white-on-black Loyalty glyph reference',
    afterSrc: '/samples/gothic-engraved-silver.webp',
    afterAlt: 'Gothic Engraved Silver material render for Loyalty',
    finish: 'Gothic Engraved Silver'
  },
  {
    id: 'print',
    text: 'EST. 1898',
    beforeSrc: '/samples/before-glyph-est1898.webp',
    beforeAlt: 'Deterministic black-on-white EST. 1898 glyph reference',
    afterSrc: '/samples/distressed-vintage-print.webp',
    afterAlt: 'Distressed Vintage Print material render for EST. 1898',
    finish: 'Distressed Vintage Print'
  }
]

export default function BeforeAfterCorridor() {
  return (
    <section
      data-testid='before-after-corridor'
      aria-label='Before and after glyph-locked material samples'
      className='rounded-2xl border border-line bg-white p-4 shadow-soft dark:border-line-dark dark:bg-paper-dark sm:p-5'
    >
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <div>
          <p className='font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-brass'>
            Glyph Reference → Real 3D Material Finish
          </p>
          <h2 className='mt-0.5 text-lg font-semibold text-ink dark:text-ink-dark'>
            Before: Exact Black &amp; White Glyphs. After: Finished Material Art.
          </h2>
        </div>
        <Link
          href='/free-old-fonts-download'
          className='inline-flex min-h-11 items-center text-xs font-semibold text-ink underline decoration-brass/60 underline-offset-4 hover:text-brass dark:text-ink-dark'
        >
          Need free open-source .ttf fonts? 24 downloads →
        </Link>
      </div>

      <div className='mt-3 grid gap-3 sm:grid-cols-3'>
        {PAIRS.map(pair => (
          <figure
            key={pair.id}
            className='rounded-xl border border-line bg-parchment/40 p-2 dark:border-line-dark dark:bg-[#1c1b18]'
          >
            <div className='flex items-center gap-1.5'>
              <img
                src={pair.beforeSrc}
                alt={pair.beforeAlt}
                width={640}
                height={400}
                loading='lazy'
                decoding='async'
                className='aspect-[16/10] min-w-0 flex-1 rounded-lg border border-line object-cover'
              />
              <span aria-hidden='true' className='shrink-0 px-0.5 text-sm font-bold text-brass'>
                →
              </span>
              <img
                src={pair.afterSrc}
                alt={pair.afterAlt}
                width={640}
                height={400}
                loading='lazy'
                decoding='async'
                className='aspect-[16/10] min-w-0 flex-1 rounded-lg border border-line object-cover'
              />
            </div>
            <figcaption className='mt-2 flex items-center justify-between gap-2 px-0.5 text-[11px]'>
              <span className='font-semibold text-ink dark:text-ink-dark'>&ldquo;{pair.text}&rdquo;</span>
              <span className='truncate text-right text-muted dark:text-muted-dark'>{pair.finish}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
