export default function KineticTypographyBackdrop() {
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-0 hidden select-none overflow-hidden lg:block'
    >
      {/* Subtle static archival typography backdrop on desktop only (zero mobile GPU/animation overhead) */}
      <div className='kinetic-vignette flex h-full w-full flex-col justify-between py-16'>
        <p className='overflow-hidden whitespace-nowrap font-display text-6xl tracking-tight text-ink/[0.04] lg:text-[6rem] dark:text-ink-dark/[0.045]'>
          Blackletter · 1517 · Fraktur · Gothic · Old English · Textura · Unifraktur · Specimen
        </p>

        <p className='overflow-hidden whitespace-nowrap font-display text-5xl italic tracking-wide text-ink/[0.035] lg:text-[5.5rem] dark:text-ink-dark/[0.04]'>
          Letterpress · Copperplate · Foundry · Archival Serif · Manuscript · Typewriter · Est. 1889
        </p>
      </div>

      {/* Outer gutter static archival glyph marks (wide desktop viewports only) */}
      <span className='font-display absolute left-4 top-28 hidden text-[7.5rem] leading-none text-ink/[0.045] xl:block dark:text-ink-dark/[0.05]'>
        𝔒
      </span>
      <span className='font-display absolute right-6 top-44 hidden text-[7rem] leading-none text-brass/[0.075] xl:block dark:text-brass/[0.09]'>
        ¶
      </span>

      {/* Subtle architectural broadsheet alignment rails */}
      <div className='mx-auto h-full max-w-6xl border-x border-ink/[0.035] dark:border-white/[0.04]' />
    </div>
  )
}
