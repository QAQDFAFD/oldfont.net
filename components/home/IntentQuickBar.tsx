import Link from 'next/link'
import clsx from 'clsx'
import { Copy, Image as ImageIcon, PenTool, Sparkles } from 'lucide-react'

const INTENTS = [
  {
    href: '#unicode-copy',
    title: 'Copy & Paste Text',
    subtitle: '18 Unicode styles for bios',
    badge: 'Free · Instant',
    icon: Copy
  },
  {
    href: '#font-image',
    title: 'Font Image & SVG Studio',
    subtitle: '50+ real fonts & curves',
    badge: 'PNG · Vector SVG',
    icon: ImageIcon
  },
  {
    href: '/ai-font-generator',
    title: 'AI 3D Material Lettering',
    subtitle: 'Gold foil, chrome & 4K PNG',
    badge: '2 Free / Day',
    icon: Sparkles
  },
  {
    href: '/tattoo-font-generator',
    title: 'Tattoo Skin & Stencil',
    subtitle: 'Preview on arm & flip SVG',
    badge: 'Skin Try-On',
    icon: PenTool
  }
] as const

export default function IntentQuickBar({ compact = false }: { compact?: boolean }) {
  return (
    <nav aria-label='Quick workflow navigator' className={clsx(!compact && 'mx-auto max-w-4xl')}>
      <div className={clsx('grid gap-2.5', compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4')}>
        {INTENTS.map(item => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className='group flex flex-col justify-between rounded-xl border border-line bg-white p-3 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-ink/45 dark:border-line-dark dark:bg-paper-dark dark:hover:border-white/30'
            >
              <div className='flex items-center justify-between gap-1.5'>
                <span className='inline-flex h-7 w-7 items-center justify-center rounded-lg bg-parchment text-ink transition group-hover:bg-ink group-hover:text-[#FAF8F4] dark:bg-[#1c1b18] dark:text-ink-dark'>
                  <Icon className='h-3.5 w-3.5' />
                </span>
                <span className='font-mono text-[10px] font-medium text-brass'>{item.badge}</span>
              </div>
              <div className='mt-2'>
                <p className='text-xs font-semibold text-ink group-hover:text-brass sm:text-[13px] dark:text-ink-dark'>
                  {item.title}
                </p>
                <p className='mt-0.5 text-[11px] text-muted dark:text-muted-dark'>{item.subtitle}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
