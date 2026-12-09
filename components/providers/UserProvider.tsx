'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  canUseProExports,
  FREE_DAILY_CREDITS,
  getPlanById,
  PAYMENTS_PAUSED_NOTICE,
  PAYMENTS_TEMPORARILY_PAUSED,
  type BillingInterval,
  type PaywallTrigger,
  type PlanTier
} from '@/lib/billing'
import { trackFontEvent } from '@/lib/analytics'
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'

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
  authPromptReason: string | null
  paywallTrigger: PaywallTrigger | null
  openPaywall: (trigger?: PaywallTrigger) => void
  closePaywall: () => void
  openAuthModal: (reason?: unknown) => void
  closeAuthModal: () => void
  syncAccountState: () => void
  consumeCredits: (cost: number, reason: string) => boolean
  setServerQuotaRemaining: (remaining: number) => void
  saveDesign: (design: Omit<SavedDesign, 'id' | 'createdAt'>) => { ok: boolean; error?: string }
  deleteDesign: (id: string) => void
  signInWithEmail: (email: string) => Promise<{ ok: boolean; message: string }>
  signOut: () => Promise<void>
  activateDemoPro: (tier?: Exclude<PlanTier, 'free'>) => void
  resetDemoToFree: () => void
  startCheckout: (planId: Exclude<PlanTier, 'free'>, interval: BillingInterval) => Promise<{ ok: boolean; message?: string }>
}

const STORAGE_KEY = 'oldfont_studio_state_v3'
const LEGACY_STORAGE_KEY = 'oldfont_studio_state_v2'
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
  authPromptReason: null,
  paywallTrigger: null,
  openPaywall: () => {},
  closePaywall: () => {},
  openAuthModal: () => {},
  closeAuthModal: () => {},
  syncAccountState: () => {},
  consumeCredits: () => true,
  setServerQuotaRemaining: () => {},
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
  const [supabaseConfigured, setSupabaseConfigured] = useState(() => isSupabaseConfigured())
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null)
  const [paywallTrigger, setPaywallTrigger] = useState<PaywallTrigger | null>(null)
  const configLoadedRef = useRef(false)
  const sessionSyncedRef = useRef(false)

  const ensureConfigLoaded = useCallback(() => {
    if (configLoadedRef.current) return
    configLoadedRef.current = true
    fetch('/api/config/status')
      .then(res => (res.ok ? res.json() : null))
      .then((status: { waffoConfigured?: boolean; supabaseConfigured?: boolean } | null) => {
        if (!status) return
        setWaffoConfigured(Boolean(status.waffoConfigured))
        setSupabaseConfigured(Boolean(status.supabaseConfigured))
      })
      .catch(() => {
        configLoadedRef.current = false
      })
  }, [])

  const syncSessionFromServer = useCallback(() => {
    if (sessionSyncedRef.current) return
    sessionSyncedRef.current = true
    fetch('/api/auth/session')
      .then(res => (res.ok ? res.json() : null))
      .then(
        (
          sessionData: {
            authenticated?: boolean
            email?: string | null
            plan?: PlanTier
            remainingToday?: number
          } | null
        ) => {
          if (!sessionData?.authenticated || !sessionData.email) return
          setUser(prev => {
            const next: UserState = {
              ...prev,
              email: sessionData.email ?? prev.email,
              userId: prev.userId || `session-${sessionData.email}`,
              plan: sessionData.plan || prev.plan,
              credits:
                typeof sessionData.remainingToday === 'number'
                  ? sessionData.remainingToday
                  : prev.credits
            }
            try {
              window.localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({ ...next, creditDate: todayKey() })
              )
            } catch {
              // Ignore storage quota errors.
            }
            return next
          })
        }
      )
      .catch(() => {
        sessionSyncedRef.current = false
      })
  }, [])

  const syncAccountState = useCallback(() => {
    ensureConfigLoaded()
    syncSessionFromServer()
  }, [ensureConfigLoaded, syncSessionFromServer])

  useEffect(() => {
    let hasStoredEmail = false
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const legacyRaw = !raw ? window.localStorage.getItem(LEGACY_STORAGE_KEY) : null
      const source = raw || legacyRaw
      if (source) {
        const parsed = JSON.parse(source) as UserState & { creditDate?: string }
        const plan = parsed.plan ?? 'free'
        const isFreeDailyRefresh = plan === 'free' && (parsed.creditDate !== todayKey() || !raw)
        const baseCredits = parsed.credits ?? FREE_DAILY_CREDITS
        hasStoredEmail = Boolean(parsed.email)
        setUser({
          email: parsed.email ?? null,
          userId: parsed.userId ?? null,
          plan,
          credits:
            plan === 'free'
              ? isFreeDailyRefresh
                ? FREE_DAILY_CREDITS
                : Math.min(baseCredits, FREE_DAILY_CREDITS)
              : baseCredits,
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

    // Avoid firing uncached API requests for anonymous visitors on initial mount;
    // only refresh session automatically when a local signed-in session exists.
    if (hasStoredEmail) {
      syncSessionFromServer()
    }
  }, [syncSessionFromServer])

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
    if (!isSupabaseConfigured()) return

    let active = true
    getSupabaseBrowserClient().then(async supabase => {
      if (!active || !supabase) return
      const [{ data }, { data: sessionResult }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.auth.getSession()
      ])
      if (!active || !data.user) return
      const authUser = data.user

      if (sessionResult.session?.access_token) {
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ supabaseAccessToken: sessionResult.session.access_token })
        }).catch(() => {})
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('plan, credits_balance, starter_pass_expires_at, waffo_subscription_id')
        .eq('id', authUser.id)
        .single()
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

    return () => {
      active = false
    }
  }, [persistUser])

  const hasProExports = useMemo(
    () => canUseProExports(user.plan, user.starterPassExpiresAt),
    [user.plan, user.starterPassExpiresAt]
  )

  const isPro = user.plan === 'pro' || user.plan === 'studio' || hasProExports

  const openPaywall = useCallback(
    (trigger: PaywallTrigger = 'general') => {
      ensureConfigLoaded()
      trackFontEvent('paywall_view', trigger, 'paywall')
      setPaywallTrigger(trigger)
    },
    [ensureConfigLoaded]
  )

  const closePaywall = useCallback(() => setPaywallTrigger(null), [])
  const openAuthModal = useCallback(
    (reason?: unknown) => {
      ensureConfigLoaded()
      syncSessionFromServer()
      setAuthPromptReason(typeof reason === 'string' && reason.trim() ? reason.trim() : null)
      setIsAuthModalOpen(true)
    },
    [ensureConfigLoaded, syncSessionFromServer]
  )
  const closeAuthModal = useCallback(() => {
    setAuthPromptReason(null)
    setIsAuthModalOpen(false)
  }, [])

  const setServerQuotaRemaining = useCallback((remaining: number) => {
    const normalized = Math.max(0, Math.floor(remaining))
    setUser(prev => {
      const next = { ...prev, credits: normalized }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, creditDate: todayKey() }))
      } catch {
        // Ignore storage quota errors.
      }
      return next
    })
  }, [])

  const consumeCredits = useCallback(
    (cost: number, reason: string) => {
      if (!user.email) {
        openAuthModal(
          'Sign in with your email to unlock 5 free daily DeepSeek AI renders (protects our API from automated abuse).'
        )
        return false
      }
      if (user.credits < cost) {
        openPaywall('ai_credits')
        return false
      }
      void reason
      persistUser({ ...user, credits: user.credits - cost })
      return true
    },
    [openAuthModal, openPaywall, persistUser, user]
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
      const cleanEmail = email.trim().toLowerCase()
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, message: 'Please enter a valid email address.' }
      }

      const supabase = await getSupabaseBrowserClient()
      if (supabase) {
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: { emailRedirectTo: `${window.location.origin}/account` }
        })
        if (error) return { ok: false, message: error.message }
        return { ok: true, message: 'Magic sign-in link sent! Check your inbox.' }
      }

      try {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail })
        })
        const data = (await res.json()) as {
          ok?: boolean
          email?: string
          plan?: PlanTier
          remainingToday?: number
          error?: string
        }
        if (!res.ok || !data.ok) {
          return { ok: false, message: data.error || 'Could not sign in.' }
        }
        persistUser({
          ...user,
          email: data.email || cleanEmail,
          userId: `session-${data.email || cleanEmail}`,
          plan: data.plan || user.plan,
          credits:
            typeof data.remainingToday === 'number' ? data.remainingToday : FREE_DAILY_CREDITS
        })
        setAuthPromptReason(null)
        setIsAuthModalOpen(false)
        return {
          ok: true,
          message: `Signed in! ${
            typeof data.remainingToday === 'number' ? data.remainingToday : FREE_DAILY_CREDITS
          } daily AI credits ready.`
        }
      } catch (error) {
        console.error('Sign in failed:', error)
        return { ok: false, message: 'Network error during sign-in. Please try again.' }
      }
    },
    [persistUser, user]
  )

  const signOut = useCallback(async () => {
    const supabase = await getSupabaseBrowserClient()
    if (supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {})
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
      if (PAYMENTS_TEMPORARILY_PAUSED) {
        return {
          ok: false,
          message: PAYMENTS_PAUSED_NOTICE.shortNotice
        }
      }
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
    authPromptReason,
    paywallTrigger,
    openPaywall,
    closePaywall,
    openAuthModal,
    closeAuthModal,
    syncAccountState,
    consumeCredits,
    setServerQuotaRemaining,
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
