import Link from 'next/link'
import { Check, Crown, Sparkles } from 'lucide-react'

const PRO_SAMPLES = [
  { src: '/samples/gold-foil-3d.webp', alt: '3D antique gold foil lettering sample', width: 640, height: 400 },
  { src: '/samples/outlined-vector.svg.webp', alt: 'Outlined vector SVG lettering sample', width: 640, height: 400 },
  { src: '/samples/tattoo-forearm-tryon.webp', alt: 'AI forearm tattoo try-on sample', width: 640, height: 400 },
  { src: '/samples/thermal-stencil.webp', alt: 'Mirrored 300DPI thermal tattoo stencil sample', width: 640, height: 400 }
]

export default function HomeDualPathCards() {
  return (
    <section data-testid='home-dual-path-cards' aria-label='Free and Pro studio paths' className='mx-auto grid max-w-5xl gap-5 md:grid-cols-2'>
      {/* Free path */}
      <article className='flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 dark:border-line-dark dark:bg-paper-dark'>
        <div>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <span className='inline-flex items-center gap-1.5 rounded-full border border-line bg-parchment px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'>
              <Sparkles className='h-3 w-3 text-brass' /> Free Forever · Zero Sign-In
            </span>
            <span className='font-mono text-sm font-bold text-ink dark:text-ink-dark'>$0</span>
          </div>
          <h2 className='font-display mt-3 text-2xl font-semibold text-ink dark:text-ink-dark'>
            Free Instant Copy &amp; 24 TTF
          </h2>
          <p className='mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300'>
            Type once, copy Old English and gothic Unicode text straight into your bio, or download verified open-source
            fonts.
          </p>
          <img
            src='/samples/free-unicode-preview.webp'
            alt='Copy-and-paste Old English, Gothic, Script and Monospace Unicode text preview'
            width={640}
            height={320}
            loading='lazy'
            decoding='async'
            className='mt-4 aspect-[2/1] w-full rounded-xl border border-line object-cover dark:border-line-dark'
          />
          <ul className='mt-4 space-y-2 text-sm text-gray-800 dark:text-gray-200'>
            {[
              '18 Unicode copy & paste styles — no account required',
              '50+ curated font previews + standard 2x PNG export',
              '24 verified local .ttf downloads (23 commercial-friendly)'
            ].map(item => (
              <li key={item} className='flex items-start gap-2'>
                <Check className='mt-0.5 h-4 w-4 shrink-0 text-brass' />
                <span className='text-xs leading-relaxed'>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className='mt-5 flex flex-wrap gap-2.5'>
          <a
            href='#unicode-copy'
            className='inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#2b2926] dark:bg-[#f3f0ea] dark:text-[#151412]'
          >
            Copy Old English Text Free →
          </a>
          <Link
            href='/free-old-fonts-download'
            className='inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-parchment px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink dark:border-line-dark dark:bg-[#1c1b18] dark:text-ink-dark'
          >
            24 TTF Downloads
          </Link>
        </div>
      </article>

      {/* Pro path */}
      <article className='flex h-full flex-col justify-between rounded-2xl border-2 border-brass bg-[#151412] p-5 text-[#f7f4eb] shadow-xl sm:p-6'>
        <div>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <span className='inline-flex items-center gap-1.5 rounded-full bg-[#e8c15a] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#151412]'>
              <Crown className='h-3 w-3' /> Pro Export Pass · $4.99 One-Time
            </span>
            <span className='font-mono text-[10px] font-semibold uppercase tracking-wide text-[#e8c15a]'>
              Zero Auto-Renewal
            </span>
          </div>
          <h2 className='font-display mt-3 text-2xl font-semibold text-white'>
            Pro 3D Foil Art, Outlined SVG &amp; Tattoo Stencil
          </h2>
          <p className='mt-1.5 text-sm leading-relaxed text-[#d9d3c7]'>
            One-time pass for finished 3D material lettering, true vector cut files, and 300DPI tattoo transfer
            stencils.
          </p>
          <div className='mt-4 grid grid-cols-4 gap-1.5'>
            {PRO_SAMPLES.map(sample => (
              <img
                key={sample.src}
                src={sample.src}
                alt={sample.alt}
                width={sample.width}
                height={sample.height}
                loading='lazy'
                decoding='async'
                className='aspect-[16/10] w-full rounded-lg border border-[#3a352e] object-cover'
              />
            ))}
          </div>
          <ul className='mt-4 space-y-2 text-[#f3f0ea]'>
            {[
              '20 HD AI Render Credits (never expire) — Gemini 3D material lettering & AI tattoo try-on',
              '30-day unlimited true Outlined Vector SVG via opentype.js + 4K 300DPI transparent PNG',
              '300DPI mirrored thermal tattoo stencil (PDF & SVG) with ruler',
              'Commercial & POD usage rights for rendered lettering & OFL/Apache outlines'
            ].map(item => (
              <li key={item} className='flex items-start gap-2'>
                <Check className='mt-0.5 h-4 w-4 shrink-0 text-[#e8c15a]' />
                <span className='text-xs leading-relaxed text-[#f3f0ea]'>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className='mt-5 flex flex-wrap gap-2.5'>
          <Link
            href='/ai-font-generator'
            className='inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#e8c15a] px-4 py-2.5 text-center text-sm font-bold text-[#151412] transition hover:bg-[#f2d27e]'
          >
            Open Pro Lettering Studio →
          </Link>
          <Link
            href='/pricing'
            className='inline-flex min-h-11 items-center justify-center rounded-xl border border-[#6f675a] px-4 py-2.5 text-sm font-semibold text-[#f7f4eb] transition hover:border-[#e8c15a]'
          >
            See $4.99 Pass
          </Link>
        </div>
        <p className='mt-2.5 text-[11px] text-[#c9c2b6]'>
          Billing paused pending final checkout test · 2 free AI preview renders/day with free email sign-in.
        </p>
      </article>
    </section>
  )
}
