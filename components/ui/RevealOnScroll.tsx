import clsx from 'clsx'

export default function RevealOnScroll({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
  delayMs?: number
}) {
  return <div className={clsx('opacity-100', className)}>{children}</div>
}
