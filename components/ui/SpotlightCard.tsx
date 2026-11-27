'use client'

import clsx from 'clsx'

export default function SpotlightCard({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) {
  const handlePointerMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <div onMouseMove={handlePointerMove} className={clsx('editorial-spotlight', className)}>
      {children}
    </div>
  )
}
