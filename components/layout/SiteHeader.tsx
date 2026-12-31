'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, Crown, Sparkles, User } from 'lucide-react'
import type { Route } from 'next'
import Container from './Container'
import { useTheme } from '@/components/providers/ThemeProvider'
import { useUser } from '@/components/providers/UserProvider'
import { PAYMENTS_TEMPORARILY_PAUSED } from '@/lib/billing'

type NavItem = {
  href: Route
  label: string
  badge?: string
}

const generatorLinks: NavItem[] = [
  { href: '/old-font-generator', label: 'Old Font Studio' },
  { href: '/old-english-font-generator', label: 'Old English Generator' },
  { href: '/tattoo-font-generator', label: 'Tattoo Font Generator', badge: 'New' },
  { href: '/gothic-font-generator', label: 'Gothic Font Generator', badge: 'New' },
  { href: '/calligraphy-font-generator', label: 'Calligraphy Generator', badge: 'New' },
  { href: '/typewriter-font-generator', label: 'Typewriter Generator' },
  { href: '/vintage-font-generator', label: 'Vintage Serif Generator' },
  { href: '/retro-font-generator', label: 'Retro Poster Generator' },
  { href: '/old-internet-font-generator', label: 'Old Internet (90s/Y2K)' }
]

const topLinks: NavItem[] = [
  { href: '/ai-font-generator', label: 'AI Effects', badge: 'AI' },
  { href: '/vintage-logo-maker', label: 'Logo Maker' },
  { href: '/font-identifier', label: 'Font Finder' },
  { href: '/free-old-fonts-download', label: 'Downloads' },
  { href: '/pricing', label: 'Pricing' }
]

export default function SiteHeader() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [generatorsOpen, setGeneratorsOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { user, isPro, openAuthModal, openPaywall } = useUser()

  return (
    <header className='sticky top-0 z-30 border-b border-line bg-[#faf8f4]/90 backdrop-blur-md dark:border-line-dark dark:bg-[#111110]/90'>
      <Container>
        <div className='flex items-center justify-between gap-2 py-3'>
          <Link href='/' className='flex shrink-0 items-center gap-2.5'>
            <img src='/logo-icon.svg' alt='OldFont.net Logo' width={36} height={36} className='h-8 w-8 rounded-lg shadow-sm md:h-9 md:w-9' />
            <span className='font-display text-lg font-semibold tracking-tight text-ink md:text-xl dark:text-ink-dark'>
              OldFont<span className='text-brass'>.net</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label='Primary' className='hidden items-center gap-1 lg:flex'>
            <div
              className='group relative'
              onMouseEnter={() => setGeneratorsOpen(true)}
              onMouseLeave={() => setGeneratorsOpen(false)}
            >
              <button
                type='button'
                onClick={() => setGeneratorsOpen(prev => !prev)}
                aria-expanded={generatorsOpen}
                aria-controls='header-generators-menu'
                className='inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper-subtle dark:text-gray-200 dark:hover:bg-[#1c1b18]'
              >
                <span>Generators</span>
                <ChevronDown className='h-3.5 w-3.5 text-muted' />
              </button>
              <div
                id='header-generators-menu'
                className={`absolute left-0 top-full z-40 w-64 pt-1 transition-opacity duration-150 ${
                  generatorsOpen
                    ? 'pointer-events-auto visible opacity-100'
                    : 'pointer-events-none invisible opacity-0 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:opacity-100'
                }`}
              >
                <div className='rounded-xl border border-line-strong bg-white p-2 shadow-xl dark:border-line-dark dark:bg-paper-dark'>
                  {generatorLinks.map(item => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setGeneratorsOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                        pathname === item.href
                          ? 'bg-paper-subtle font-semibold text-brass dark:bg-[#1c1b18]'
                          : 'text-ink hover:bg-paper-subtle dark:text-gray-200 dark:hover:bg-[#1c1b18]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className='rounded-full bg-brass/10 px-2 py-0.5 text-[10px] font-semibold text-brass'>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {topLinks.map(link => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-paper-subtle dark:hover:bg-[#1c1b18] ${
                    isActive ? 'text-brass' : 'text-ink dark:text-gray-200'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className='rounded bg-brass/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brass'>
                      {link.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right Controls: Credits / Pro / Auth / Theme */}
          <div className='flex items-center gap-2'>
            {user.email ? (
              <Link
                href='/account'
                className='hidden items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-ink sm:inline-flex dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
                title='AI Credits & Studio Account'
              >
                <Sparkles className='h-3.5 w-3.5 text-brass' />
                <span>{user.credits}</span>
              </Link>
            ) : (
              <button
                type='button'
                onClick={() =>
                  openAuthModal('Sign in free with your email to unlock 2 free daily AI preview renders.')
                }
                className='hidden items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-ink sm:inline-flex dark:border-line-dark dark:bg-paper-dark dark:text-ink-dark'
                title='2 free daily AI preview renders with free email sign-in'
                aria-label={`${user.credits} free daily AI preview renders — sign in`}
              >
                <Sparkles className='h-3.5 w-3.5 text-brass' />
                <span>{user.credits}</span>
              </button>
            )}

            {isPro ? (
              <Link
                href='/account'
                className='hidden items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] sm:inline-flex dark:bg-[#f3f0ea] dark:text-[#151412]'
              >
                <Crown className='h-3.5 w-3.5 text-brass' />
                <span>{user.plan.toUpperCase()}</span>
              </Link>
            ) : (
              <button
                type='button'
                onClick={() => openPaywall('general')}
                title={
                  PAYMENTS_TEMPORARILY_PAUSED
                    ? 'Pro Export Pass launching soon ($4.99 one-time) — enjoy 2 free AI preview renders daily'
                    : undefined
                }
                className='hidden items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] shadow-sm transition hover:bg-[#2b2926] sm:inline-flex dark:bg-[#f3f0ea] dark:text-[#151412] dark:hover:bg-white'
              >
                <Crown className='h-3.5 w-3.5 text-brass' />
                <span>{PAYMENTS_TEMPORARILY_PAUSED ? 'Pro · Soon' : 'Go Pro'}</span>
              </button>
            )}

            {user.email ? (
              <Link
                href='/account'
                aria-label='Account menu'
                className='hidden h-9 items-center gap-1 rounded-lg border border-brass/25 px-2.5 text-xs font-medium text-ink hover:bg-parchment md:inline-flex dark:text-gray-200 dark:hover:bg-gray-800'
              >
                <User className='h-3.5 w-3.5 text-brass' />
                <span>Account</span>
              </Link>
            ) : (
              <button
                type='button'
                onClick={openAuthModal}
                aria-label='Sign in'
                className='hidden h-9 items-center gap-1 rounded-lg border border-brass/25 px-2.5 text-xs font-medium text-ink hover:bg-parchment md:inline-flex dark:text-gray-200 dark:hover:bg-gray-800'
              >
                <User className='h-3.5 w-3.5 text-brass' />
                <span>Sign in</span>
              </button>
            )}

            <button
              type='button'
              onClick={toggleTheme}
              className='flex h-9 w-9 items-center justify-center rounded-lg text-ink transition-colors hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? (
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' strokeWidth='2' stroke='currentColor'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z' />
                </svg>
              ) : (
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' strokeWidth='2' stroke='currentColor'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z' />
                </svg>
              )}
            </button>

            <button
              type='button'
              className='flex h-9 w-9 items-center justify-center rounded-lg text-ink transition-colors hover:bg-gray-200 lg:hidden dark:text-gray-300 dark:hover:bg-gray-700'
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg className='h-6 w-6' fill='none' viewBox='0 0 24 24' strokeWidth='2' stroke='currentColor'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M6 18L18 6M6 6l12 12' />
                </svg>
              ) : (
                <svg className='h-6 w-6' fill='none' viewBox='0 0 24 24' strokeWidth='2' stroke='currentColor'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5' />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav aria-label='Mobile navigation' className='border-t border-brass/20 pb-4 lg:hidden dark:border-gray-700'>
            <div className='grid grid-cols-2 gap-1.5 pt-3'>
              {[...topLinks, ...generatorLinks].map(link => {
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-parchment text-brass dark:bg-gray-800 dark:text-amber-400'
                        : 'text-ink hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
              {user.email ? (
                <Link
                  href='/account'
                  onClick={() => setMobileMenuOpen(false)}
                  className='rounded-lg bg-parchment px-3 py-2 text-sm font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'
                >
                  Account ({user.credits} Credits)
                </Link>
              ) : (
                <button
                  type='button'
                  onClick={() => {
                    setMobileMenuOpen(false)
                    openAuthModal('Sign in free with your email to unlock 2 free daily AI preview renders.')
                  }}
                  className='rounded-lg bg-parchment px-3 py-2 text-left text-sm font-semibold text-ink dark:bg-gray-800 dark:text-gray-200'
                >
                  Sign in ({user.credits} Free AI Previews)
                </button>
              )}
            </div>
          </nav>
        )}
      </Container>
    </header>
  )
}
