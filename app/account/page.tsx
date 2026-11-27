import type { Metadata } from 'next'
import AccountDashboard from '@/components/billing/AccountDashboard'

export const metadata: Metadata = {
  title: 'Studio Account & Billing',
  description: 'Manage your OldFont Studio subscription, AI credits, saved typography drafts, and commercial license certificates.',
  robots: {
    index: false,
    follow: false
  }
}

export default function AccountPage() {
  return (
    <div className='space-y-6 pb-16 pt-6'>
      <header className='space-y-2'>
        <p className='text-xs font-semibold uppercase tracking-wide text-brass'>OldFont Studio Workspace</p>
        <h1 className='text-3xl font-semibold text-ink'>Account, Credits &amp; Saved Drafts</h1>
      </header>
      <AccountDashboard />
    </div>
  )
}
