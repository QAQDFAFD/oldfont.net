import Link from 'next/link'

export default function ProStudioLinkLine({ className = '' }: { className?: string }) {
  return (
    <p className={`text-center text-xs leading-relaxed text-muted dark:text-muted-dark ${className}`}>
      Need 4K transparent Gold Foil artwork, outlined Vector SVG, or a mirrored Tattoo Stencil?{' '}
      <Link
        href='/ai-font-generator'
        className='font-semibold text-ink underline decoration-brass/60 underline-offset-4 hover:text-brass dark:text-ink-dark'
      >
        Open the Pro Lettering Studio →
      </Link>
    </p>
  )
}
