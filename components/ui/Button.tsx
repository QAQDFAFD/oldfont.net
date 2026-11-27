import type { ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

export default function Button({
  children,
  className,
  variant = 'primary',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        variant === 'primary'
          ? 'bg-ink text-[#FAF8F4] shadow-soft hover:bg-[#2b2926] focus-visible:outline-brass dark:bg-[#f3f0ea] dark:text-[#151412] dark:hover:bg-white'
          : 'border border-line-strong bg-white text-ink hover:bg-paper-subtle focus-visible:outline-brass dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark dark:hover:bg-[#24221f]',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
