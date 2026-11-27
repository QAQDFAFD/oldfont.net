export type PlanTier = 'free' | 'starter' | 'pro' | 'studio'

export type BillingInterval = 'monthly' | 'yearly' | 'one_time'

export type PaywallTrigger =
  | 'export_4k'
  | 'export_svg'
  | 'export_stencil'
  | 'commercial_license'
  | 'ai_credits'
  | 'custom_font_maker'
  | 'cloud_save'
  | 'general'

export type PricingPlan = {
  id: PlanTier
  name: string
  tagline: string
  badge?: string
  monthlyPriceUsd: number
  yearlyPriceUsd: number
  yearlyMonthlyEquivalentUsd?: number
  oneTimePriceUsd?: number
  creditsLabel: string
  creditsPerCycle: number
  highlights: string[]
  ctaLabel: string
}

export const FREE_DAILY_CREDITS = 5

export const PAYMENTS_TEMPORARILY_PAUSED = true

export const PAYMENTS_PAUSED_NOTICE = {
  badge: 'Subscriptions Launching Soon',
  title: 'Paid plans are temporarily unavailable while we finalize billing',
  body: 'Checkout is currently paused—no charges are active yet. Sign in free with your email to enjoy 5 free AI generations every day, plus unlimited Unicode copy & paste, 50+ vintage fonts, standard PNG exports, and 24 TTF downloads. Full subscription plans will launch soon.',
  shortNotice:
    'Paid checkout is temporarily unavailable while we finalize our subscription service. Enjoy 5 free AI generations every day with free email sign-in—paid plans are launching soon.',
  ctaLabel: 'Coming Soon · Billing Paused'
} as const

export const AI_CREDIT_COSTS = {
  textEffect: 1,
  tattooPreview: 1,
  identifyFont: 1,
  eraRewrite: 1,
  brandConcept: 1
} as const

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Instant copy & paste, standard PNGs & 5 daily AI tries',
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    creditsLabel: '5 AI credits / day (sign-in)',
    creditsPerCycle: 5,
    highlights: [
      'Unlimited Unicode copy & paste (18 vintage & ornate styles)',
      '50+ vintage, gothic & typewriter web fonts',
      'Standard PNG exports (2x preview resolution)',
      '5 daily AI tries after free email sign-in (SVG art, tattoo try-on, font finder)',
      '24 direct TTF downloads with license notes'
    ],
    ctaLabel: 'Current Free Plan'
  },
  {
    id: 'starter',
    name: 'Starter Pass',
    tagline: 'One-time pass for tattoos, weddings & single projects',
    badge: 'No Subscription',
    monthlyPriceUsd: 4.99,
    yearlyPriceUsd: 4.99,
    oneTimePriceUsd: 4.99,
    creditsLabel: '50 AI credits (never expire)',
    creditsPerCycle: 50,
    highlights: [
      'One-time payment — zero recurring auto-renewal',
      '7 days of unlimited 4K transparent PNG & Vector SVG exports',
      'Tattoo artist thermal transfer Stencil exports (mirrored)',
      '50 never-expiring AI credits for skin try-on & text effects',
      'Personal + single-project commercial certificate'
    ],
    ctaLabel: 'Get 7-Day Pass ($4.99)'
  },
  {
    id: 'pro',
    name: 'Pro Studio',
    tagline: 'Built for designers, tattoo studios & Etsy / POD creators',
    badge: 'Most Popular',
    monthlyPriceUsd: 9.99,
    yearlyPriceUsd: 69,
    yearlyMonthlyEquivalentUsd: 5.75,
    creditsLabel: '300 AI credits / month',
    creditsPerCycle: 300,
    highlights: [
      'Unlimited 4K Ultra-HD transparent PNG exports',
      'True outlined Vector SVG exports (Cricut, Illustrator, Figma)',
      'Unlimited Tattoo Stencil SVG/PNG + AI skin try-on previews',
      'Commercial & Print-on-Demand (POD) License Certificate',
      '300 monthly AI credits + cloud project saving & custom TTF upload'
    ],
    ctaLabel: 'Upgrade to Pro'
  },
  {
    id: 'studio',
    name: 'Studio / POD Max',
    tagline: 'Full-scale typography studio & custom AI font generation',
    badge: 'Best for Teams & Merch',
    monthlyPriceUsd: 24.99,
    yearlyPriceUsd: 199,
    yearlyMonthlyEquivalentUsd: 16.58,
    creditsLabel: '1,200 AI credits / month',
    creditsPerCycle: 1200,
    highlights: [
      'Everything in Pro Studio with extended POD / merch rights',
      '1,200 monthly AI credits for high-volume branding & merch',
      'Up to 5 custom installable AI TTF/OTF font builds / month',
      'Bulk multi-style export & priority AI rendering queue',
      'Dedicated license ledger for client & agency deliverables'
    ],
    ctaLabel: 'Go Studio Max'
  }
]

export const PAYWALL_COPY: Record<
  PaywallTrigger,
  { title: string; subtitle: string; benefits: string[] }
> = {
  export_4k: {
    title: 'Unlock 4K Transparent PNG Exports',
    subtitle:
      'Export crisp 4x resolution lettering with true alpha transparency — ready for shirts, logos, thumbnails, and print.',
    benefits: [
      'True transparent background (no parchment box)',
      'Up to 4K Ultra-HD print clarity',
      'Includes Commercial & POD License Certificate'
    ]
  },
  export_svg: {
    title: 'Unlock Print-Ready Vector SVG',
    subtitle:
      'Convert your vintage, gothic, or calligraphy lettering into infinitely scalable vector paths for Cricut, Illustrator, and engraving.',
    benefits: [
      'Font-independent outlined SVG paths',
      'Works in Cricut Design Space, Figma & Illustrator',
      'Includes curved badges & ornamental frames'
    ]
  },
  export_stencil: {
    title: 'Download Tattoo Thermal Stencil',
    subtitle:
      'Export a high-contrast, mirror-flipped black-on-white tattoo stencil ready for your tattoo artist’s transfer paper.',
    benefits: [
      'Crisp thermal-ready outline & solid ink modes',
      'Optional horizontal mirror flip for transfer printing',
      'Pair with AI skin placement preview'
    ]
  },
  commercial_license: {
    title: 'Commercial & Etsy / POD License',
    subtitle:
      'Sell merch, wedding stationery, logos, and client designs with confidence using a verified OldFont Studio license certificate.',
    benefits: [
      'Covers Etsy, Shopify, Printful & client deliverables',
      'Instant downloadable PDF/HTML license certificate',
      'Includes font provenance & SIL OFL verification'
    ]
  },
  ai_credits: {
    title: 'Power Up Your AI Typography Credits',
    subtitle:
      'Generate photorealistic gold-foil, carved wood, chrome, and skin-blended tattoo lettering with 100% accurate spelling.',
    benefits: [
      '300–1,200 monthly AI credits or $4.99 Starter Pass',
      'Font-mask guided rendering (no garbled AI letters)',
      'Includes 4K transparent & vector exports'
    ]
  },
  custom_font_maker: {
    title: 'AI Custom Installable Font Maker',
    subtitle:
      'Turn your style prompt or handwriting sample into an installable .TTF/.OTF font package for Mac, Windows, Canva, and Procreate.',
    benefits: [
      'Full A–Z, a–z, and 0–9 vector glyph synthesis',
      'Standard .TTF / .WOFF2 package with commercial rights',
      'Included in Studio / POD Max plan'
    ]
  },
  cloud_save: {
    title: 'Save Projects & Brand Presets to Cloud',
    subtitle:
      'Keep your typography settings, color palettes, and client variants synced across devices.',
    benefits: [
      'One-click reopen in Studio on any device',
      'Organize client logos, tattoo drafts & merch runs',
      'Included in Pro & Studio plans'
    ]
  },
  general: {
    title: 'Upgrade to OldFont Pro Studio',
    subtitle:
      'Go beyond basic text previews with 4K transparent exports, vector SVG, tattoo stencils, AI textures, and commercial licensing.',
    benefits: [
      'Unlimited Vector SVG & 4K Transparent PNG',
      'AI Vintage Text Effects & Tattoo Skin Try-On',
      'Commercial & POD License included'
    ]
  }
}

export function canUseProExports(plan: PlanTier, starterPassExpiresAt?: string | null): boolean {
  if (plan === 'pro' || plan === 'studio') return true
  if (plan === 'starter') {
    if (!starterPassExpiresAt) return true
    return new Date(starterPassExpiresAt).getTime() > Date.now()
  }
  return false
}

export function getPlanById(planId: PlanTier): PricingPlan {
  return PRICING_PLANS.find(p => p.id === planId) ?? PRICING_PLANS[0]
}
