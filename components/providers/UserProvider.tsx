'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  canUseProExports,
  FREE_DAILY_CREDITS,
  getPlanById,
  type BillingInterval,
  type PaywallTrigger,
  type PlanTier
} from '@/lib/billing'
import { trackFontEvent } from '@/lib/analytics'
import { getSupabaseBrowserClient } from '@/lib/supabase'

export type SavedDesign = {
  id: string
  title: string
  toolType: string
  createdAt: string
  config: Record<string, unknown>
}

export type UserState = {
  email: string | null
  userId: string | null
  plan: PlanTier
  credits: number
  starterPassExpiresAt: string | null
  waffoSubscriptionId: string | null
  demoMode: boolean
}

type UserContextValue = {
  user: UserState
  isPro: boolean
  hasProExports: boolean
  savedDesigns: SavedDesign[]
  waffoConfigured: boolean
  supabaseConfigured: boolean
  isAuthModalOpen: boolean
  paywallTrigger: PaywallTrigger | null
  openPaywall: (trigger?: PaywallTrigger) => void
  closePaywall: () => void
  openAuthModal: () => void
  closeAuthModal: () => void
  consumeCredits: (cost: number, reason: string) => boolean
  saveDesign: (design: Omit<SavedDesign, 'id' | 'createdAt'>) => { ok: boolean; error?: string }
  deleteDesign: (id: string) => void
  signInWithEmail: (email: string) => Promise<{ ok: boolean; message: string }>
  signOut: () => Promise<void>
  activateDemoPro: (tier?: Exclude<PlanTier, 'free'>) => void
  resetDemoToFree: () => void
  startCheckout: (planId: Exclude<PlanTier, 'free'>, interval: BillingInterval) => Promise<{ ok: boolean; message?: string }>
}

const STORAGE_KEY = 'oldfont_studio_state_v1'
const DESIGNS_KEY = 'oldfont_studio_designs_v1'

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

const DEFAULT_USER: UserState = {
  email: null,
  userId: null,
  plan: 'free',
  credits: FREE_DAILY_CREDITS,
  starterPassExpiresAt: null,
  waffoSubscriptionId: null,
  demoMode: false
}

const fallbackContext: UserContextValue = {
  user: DEFAULT_USER,
  isPro: false,
  hasProExports: false,
  savedDesigns: [],
  waffoConfigured: false,
  supabaseConfigured: false,
  isAuthModalOpen: false,
  paywallTrigger: null,
  openPaywall: () => {},
  closePaywall: () => {},
  openAuthModal: () => {},
  closeAuthModal: () => {},
  consumeCredits: () => true,
  saveDesign: () => ({ ok: true }),
  deleteDesign: () => {},
  signInWithEmail: async () => ({ ok: true, message: 'Signed in locally' }),
  signOut: async () => {},
  activateDemoPro: () => {},
  resetDemoToFree: () => {},
  startCheckout: async () => ({ ok: false, message: 'Checkout unavailable in standalone test mode' })
}

const UserContext = createContext<UserContextValue>(fallbackContext)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState>(DEFAULT_USER)
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([])
  const [waffoConfigured, setWaffoConfigured] = useState(false)
  const [supabaseConfigured, setSupabaseConfigured] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [paywallTrigger, setPaywallTrigger] = useState<PaywallTrigger | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as UserState & { creditDate?: string }
        const isFreeDailyRefresh = parsed.plan === 'free' && parsed.creditDate !== todayKey()
        setUser({
          email: parsed.email ?? null,
          userId: parsed.userId ?? null,
          plan: parsed.plan ?? 'free',
          credits: isFreeDailyRefresh ? FREE_DAILY_CREDITS : (parsed.credits ?? FREE_DAILY_CREDITS),
          starterPassExpiresAt: parsed.starterPassExpiresAt ?? null,
          waffoSubscriptionId: parsed.waffoSubscriptionId ?? null,
          demoMode: Boolean(parsed.demoMode)
        })
      }
      const rawDesigns = window.localStorage.getItem(DESIGNS_KEY)
      if (rawDesigns) {
        setSavedDesigns(JSON.parse(rawDesigns) as SavedDesign[])
      }
    } catch {
      // Ignore storage read errors in restricted environments.
    }

    fetch('/api/config/status')
      .then(res => (res.ok ? res.json() : null))
      .then((status: { waffoConfigured?: boolean; supabaseConfigured?: boolean } | null) => {
        if (!status) return
        setWaffoConfigured(Boolean(status.waffoConfigured))
        setSupabaseConfigured(Boolean(status.supabaseConfigured))
      })
      .catch(() => {})
  }, [])

  const persistUser = useCallback((next: UserState) => {
    setUser(next)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...next, creditDate: todayKey() })
      )
    } catch {
      // Ignore storage quota errors.
    }
  }, [])

  const persistDesigns = useCallback((next: SavedDesign[]) => {
    setSavedDesigns(next)
    try {
      window.localStorage.setItem(DESIGNS_KEY, JSON.stringify(next.slice(0, 50)))
    } catch {
      // Ignore storage quota errors.
    }
  }, [])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    let active = true
    supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return
      const authUser = data.user
      supabase
        .from('profiles')
        .select('plan, credits_balance, starter_pass_expires_at, waffo_subscription_id')
        .eq('id', authUser.id)
        .single()
        .then(({ data: profile }) => {
          if (!active) return
          persistUser({
            email: authUser.email ?? null,
            userId: authUser.id,
            plan: (profile?.plan as PlanTier | undefined) ?? 'free',
            credits: profile?.credits_balance ?? FREE_DAILY_CREDITS,
            starterPassExpiresAt: profile?.starter_pass_expires_at ?? null,
            waffoSubscriptionId: profile?.waffo_subscription_id ?? null,
            demoMode: false
          })
        })
    })

    return () => {
      active = false
    }
  }, [persistUser])

  const hasProExports = useMemo(
    () => canUseProExports(user.plan, user.starterPassExpiresAt),
    [user.plan, user.starterPassExpiresAt]
  )

  const isPro = user.plan === 'pro' || user.plan === 'studio' || hasProExports

  const openPaywall = useCallback((trigger: PaywallTrigger = 'general') => {
    trackFontEvent('paywall_view', trigger, 'paywall')
    setPaywallTrigger(trigger)
  }, [])

  const closePaywall = useCallback(() => setPaywallTrigger(null), [])
  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), [])
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), [])

  const consumeCredits = useCallback(
    (cost: number, reason: string) => {
      if (user.credits < cost) {
        openPaywall('ai_credits')
        return false
      }
      void reason
      persistUser({ ...user, credits: user.credits - cost })
      return true
    },
    [openPaywall, persistUser, user]
  )

  const saveDesign = useCallback(
    (design: Omit<SavedDesign, 'id' | 'createdAt'>) => {
      if (!hasProExports && savedDesigns.length >= 3) {
        openPaywall('cloud_save')
        return { ok: false, error: 'Free plan saves up to 3 local drafts. Upgrade for unlimited cloud projects.' }
      }
      const nextItem: SavedDesign = {
        ...design,
        id: `design-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString()
      }
      persistDesigns([nextItem, ...savedDesigns])
      return { ok: true }
    },
    [hasProExports, openPaywall, persistDesigns, savedDesigns]
  )

  const deleteDesign = useCallback(
    (id: string) => {
      persistDesigns(savedDesigns.filter(item => item.id !== id))
    },
    [persistDesigns, savedDesigns]
  )

  const signInWithEmail = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim()
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, message: 'Please enter a valid email address.' }
      }

      const supabase = getSupabaseBrowserClient()
      if (supabase) {
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: { emailRedirectTo: `${window.location.origin}/account` }
        })
        if (error) return { ok: false, message: error.message }
        return { ok: true, message: 'Magic sign-in link sent! Check your inbox.' }
      }

      persistUser({ ...user, email: cleanEmail, userId: `local-${cleanEmail}` })
      setIsAuthModalOpen(false)
      return {
        ok: true,
        message: 'Signed in with local workspace session (configure Supabase for cross-device sync).'
      }
    },
    [persistUser, user]
  )

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    if (supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    persistUser(DEFAULT_USER)
  }, [persistUser])

  const activateDemoPro = useCallback(
    (tier: Exclude<PlanTier, 'free'> = 'pro') => {
      const plan = getPlanById(tier)
      persistUser({
        ...user,
        email: user.email || 'preview@oldfont.net',
        plan: tier,
        credits: plan.creditsPerCycle,
        starterPassExpiresAt:
          tier === 'starter' ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null,
        demoMode: true
      })
      setPaywallTrigger(null)
    },
    [persistUser, user]
  )

  const resetDemoToFree = useCallback(() => {
    persistUser({
      ...user,
      plan: 'free',
      credits: FREE_DAILY_CREDITS,
      starterPassExpiresAt: null,
      demoMode: false
    })
  }, [persistUser, user])

  const startCheckout = useCallback(
    async (planId: Exclude<PlanTier, 'free'>, interval: BillingInterval) => {
      trackFontEvent('checkout_start', `${planId}_${interval}`, 'checkout')
      try {
        const response = await fetch('/api/waffo/checkout', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            planId,
            interval,
            trigger: paywallTrigger || 'general',
            userId: user.userId,
            email: user.email,
            returnPath: window.location.pathname
          })
        })
        const data = (await response.json()) as {
          configured?: boolean
          url?: string | null
          subscriptionId?: string | null
          message?: string
          error?: string
        }
        if (data.subscriptionId && !user.waffoSubscriptionId) {
          persistUser({ ...user, waffoSubscriptionId: data.subscriptionId })
        }
        if (data.url) {
          window.location.href = data.url
          return { ok: true }
        }
        return {
          ok: false,
          message: data.message || data.error || 'Waffo checkout is not configured yet.'
        }
      } catch (error) {
        console.error('Checkout start error:', error)
        return { ok: false, message: 'Could not start Waffo checkout. Please try again.' }
      }
    },
    [paywallTrigger, persistUser, user]
  )

  const value: UserContextValue = {
    user,
    isPro,
    hasProExports,
    savedDesigns,
    waffoConfigured,
    supabaseConfigured,
    isAuthModalOpen,
    paywallTrigger,
    openPaywall,
    closePaywall,
    openAuthModal,
    closeAuthModal,
    consumeCredits,
    saveDesign,
    deleteDesign,
    signInWithEmail,
    signOut,
    activateDemoPro,
    resetDemoToFree,
    startCheckout
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser(): UserContextValue {
  return useContext(UserContext)
}
