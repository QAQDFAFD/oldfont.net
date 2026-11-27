'use client'

import dynamic from 'next/dynamic'
import { useUser } from '@/components/providers/UserProvider'

const UpgradeModal = dynamic(() => import('@/components/billing/UpgradeModal'), {
  ssr: false
})

const AuthModal = dynamic(() => import('@/components/billing/AuthModal'), {
  ssr: false
})

export default function StudioModals() {
  const { paywallTrigger, isAuthModalOpen } = useUser()

  return (
    <>
      {paywallTrigger ? <UpgradeModal /> : null}
      {isAuthModalOpen ? <AuthModal /> : null}
    </>
  )
}
