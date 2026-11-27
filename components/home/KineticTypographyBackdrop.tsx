export default function KineticTypographyBackdrop() {
  const rowOne =
    'Blackletter · 1517 · Fraktur · Gothic · Old English · Textura · Unifraktur · '
  const rowTwo =
    'Letterpress · Copperplate · Specimen · Foundry · Archival Serif · Manuscript · '
  const rowThree =
    'MEMENTO MORI · MMXXVI · EST. 1889 · TYPE STUDIO · HERITAGE SEAL · VECTOR SVG · '

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-0 select-none overflow-hidden'
    >
      {/* Center-softening radial mask so form inputs and generated fonts stay effortlessly legible */}
      <div className='kinetic-vignette flex h-full w-full flex-col justify-between py-14'>
        <div className='overflow-hidden whitespace-nowrap'>
          <div className='animate-marquee-left font-unifraktur text-6xl tracking-tight text-ink/[0.05] sm:text-7xl lg:text-[6.5rem] dark:text-ink-dark/[0.055]'>
            <span>{rowOne}</span>
            <span>{rowOne}</span>
          </div>
        </div>

        <div className='overflow-hidden whitespace-nowrap'>
          <div className='animate-marquee-right font-display text-5xl italic tracking-wide text-ink/[0.045] sm:text-7xl lg:text-[6rem] dark:text-ink-dark/[0.05]'>
            <span>{rowTwo}</span>
            <span>{rowTwo}</span>
          </div>
        </div>

        <div className='overflow-hidden whitespace-nowrap'>
          <div className='animate-marquee-left font-cinzel text-5xl tracking-[0.14em] text-ink/[0.045] sm:text-6xl lg:text-[5.5rem] dark:text-ink-dark/[0.05]'>
            <span>{rowThree}</span>
            <span>{rowThree}</span>
          </div>
        </div>
      </div>

      {/* Outer gutter floating archival glyph marks (wide viewports only) */}
      <span className='animate-float-glyph-a font-blackletter absolute left-4 top-28 hidden text-[8rem] leading-none text-ink/[0.055] xl:block dark:text-ink-dark/[0.06]'>
        𝔒
      </span>
      <span className='animate-float-glyph-b font-display absolute right-6 top-44 hidden text-[7.5rem] leading-none text-brass/[0.09] xl:block dark:text-brass/[0.11]'>
        ¶
      </span>
      <span className='animate-float-glyph-b font-playfair-display absolute bottom-28 left-8 hidden text-[6.5rem] italic leading-none text-ink/[0.045] xl:block dark:text-ink-dark/[0.05]'>
        Æ
      </span>
      <span className='animate-float-glyph-a font-cinzel absolute bottom-24 right-8 hidden text-[6.5rem] leading-none text-ink/[0.045] xl:block dark:text-ink-dark/[0.05]'>
        §
      </span>

      {/* Subtle architectural broadsheet alignment rails */}
      <div className='mx-auto h-full max-w-6xl border-x border-ink/[0.035] dark:border-white/[0.04]' />
    </div>
  )
}
