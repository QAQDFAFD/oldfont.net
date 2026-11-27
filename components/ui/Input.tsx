import type { InputHTMLAttributes } from 'react'
import clsx from 'clsx'

export default function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm transition focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark',
        className
      )}
      {...props}
    />
  )
}
