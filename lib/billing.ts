export type PlanTier = 'free' | 'pro'

export type BillingInterval = 'one_time' | 'monthly' | 'yearly'

export type PaywallTrigger =
  | 'export_4k'
  | 'export_svg'
  | 'export_stencil'
  | 'commercial_license'
  | 'ai_credits'
  | 'cloud_save'
  | 'general'

export type PricingPlan = {
  id: PlanTier
  name: string
  tagline: string
  badge?: string
  priceUsd: number
  oneTimePriceUsd?: number
  creditsLabel: string
  creditsPerCycle: number
  highlights: string[]
  ctaLabel: string
}

export const FREE_DAILY_CREDITS = 2
export const FREE_DAILY_AI_PREVIEW_RENDERS = 2
export const PRO_EXPORT_PASS_PRICE_USD = 4.99
export const PRO_EXPORT_PASS_CREDITS = 20
export const PRO_EXPORT_WINDOW_DAYS = 30
export const PRO_AI_4K_CREDIT_COST = 2

export const PAYMENTS_TEMPORARILY_PAUSED = true

export const PAYMENTS_PAUSED_NOTICE = {
  badge: 'Billing Paused',
  title: 'Pro Export Pass checkout is temporarily paused while we finalize billing',
  body: 'Checkout is currently paused—no charges are active yet. Everything in the Free tier stays open: 18 Unicode copy styles, 50+ font previews, standard 2x PNGs, 24 local .ttf downloads, and 2 free AI preview renders every day with free email sign-in (1K preview quality). The $4.99 one-time Pro Export Pass (zero auto-renewal) will open after our final Gemini image-quality check.',
  shortNotice:
    'Paid checkout is temporarily unavailable while we finalize the Pro Export Pass. Enjoy 2 free AI preview renders every day with free email sign-in—no charges are active.',
  ctaLabel: 'Coming Soon · Billing Paused'
} as const

export const AI_CREDIT_COSTS = {
  textEffect: 1,
  tattooPreview: 1,
  materialLettering: 1,
  tattooTryOn: 1,
  identifyFont: 1,
  eraRewrite: 1,
  brandConcept: 1
} as const

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: '$0 forever — copy & paste, standard PNGs, 24 local .ttf downloads, and 2 free AI preview renders daily',
    badge: 'Free Forever',
    priceUsd: 0,
    creditsLabel: '2 free AI preview renders / day (sign-in)',
    creditsPerCycle: FREE_DAILY_AI_PREVIEW_RENDERS,
    highlights: [
      'Unlimited Unicode copy & paste (18 vintage, Old English, gothic & typewriter styles)',
      'Live preview of 50+ curated fonts + free standard 2x PNG exports (lightweight preview)',
      'Direct download of 24 verified local .ttf files (23 SIL OFL / Apache 2.0 commercial-friendly, 1 personal-use)',
      '2 free AI preview renders / day — 1K watermarked preview quality with free email sign-in (Gemini material lettering & AI tattoo try-on)'
    ],
    ctaLabel: 'Open Free Studio'
  },
  {
    id: 'pro',
    name: 'Pro Export Pass',
    tagline: '$4.99 one-time · zero auto-renewal — 20 HD AI Render Credits + 30-day unlimited deterministic Pro exports',
    badge: 'Most Popular · One-Time',
    priceUsd: PRO_EXPORT_PASS_PRICE_USD,
    oneTimePriceUsd: PRO_EXPORT_PASS_PRICE_USD,
    creditsLabel: '20 HD AI Render Credits (never expire)',
    creditsPerCycle: PRO_EXPORT_PASS_CREDITS,
    highlights: [
      'One-time payment — zero recurring subscription, zero auto-renewal',
      '20 HD AI Render Credits (never expire): 3D Vintage Material Lettering & AI Tattoo Skin Try-On via Gemini. 1 credit = 2K transparent/high-res; optional 2 credits = 4K print-ready',
      '30-day unlimited deterministic Pro exports: true Outlined Vector SVG via opentype.js (Cricut, Illustrator, print/embroidery ready), 4K 300DPI transparent PNG, and 300DPI mirrored thermal tattoo stencil (PDF & SVG)',
      'Commercial & POD usage rights for rendered lettering and SIL OFL/Apache font outlines (1 personal-use exception: Old Englishish Regular)'
    ],
    ctaLabel: 'Get Pro Export Pass ($4.99)'
  }
]

export const PAYWALL_COPY: Record<
  PaywallTrigger,
  { title: string; subtitle: string; benefits: string[] }
> = {
  export_4k: {
    title: 'Unlock 4K 300DPI Transparent PNG Exports',
    subtitle:
      'Export crisp 3840px-wide lettering with true alpha transparency — ready for shirts, logos, thumbnails, and print.',
    benefits: [
      'True transparent background (no parchment box)',
      '3840px wide (4K) at 300DPI print clarity',
      '30-day unlimited deterministic Pro exports'
    ]
  },
  export_svg: {
    title: 'Unlock True Outlined Vector SVG',
    subtitle:
      'Convert your vintage, gothic, or calligraphy lettering into font-independent vector paths via opentype.js for Cricut, Illustrator, and engraving.',
    benefits: [
      'True <path> outlines — zero embedded <text> or missing glyphs',
      'Works in Cricut Design Space, Figma & Illustrator',
      'Includes multiline, spacing, line-height & curved arc'
    ]
  },
  export_stencil: {
    title: 'Download 300DPI Thermal Tattoo Stencil',
    subtitle:
      'Export a pure black-and-white, mirror-flipped stencil at exact physical width ready for your tattoo artist’s thermal transfer paper.',
    benefits: [
      'Outline Only (Thermal Transfer) or Solid Black Fill',
      'Mirrored for Thermal Paper — default ON for direct skin transfer',
      '3" / 4" / 5" / 6" presets at 300DPI with size ruler, SVG + PNG/PDF'
    ]
  },
  commercial_license: {
    title: 'Commercial & POD Usage Rights',
    subtitle:
      'Use your rendered lettering and SIL OFL/Apache outlines in Etsy, Shopify, Printful, and client deliverables with the one-time Pro Export Pass.',
    benefits: [
      'Commercial & POD usage rights for rendered artwork',
      '23 of 24 local .ttf fonts are SIL OFL / Apache 2.0 commercial-friendly',
      'One personal-use exception: Old Englishish Regular'
    ]
  },
  ai_credits: {
    title: 'Get 20 HD AI Render Credits',
    subtitle:
      'Generate 3D gold foil, liquid chrome, carved oak, and realistic skin-blended tattoo lettering with exact glyph spelling.',
    benefits: [
      '20 HD AI Render Credits (never expire) with $4.99 Pro Export Pass',
      '1 credit = 2K transparent/high-res; 2 credits = 4K print-ready',
      'Includes watermark-free downloads and matching outlined SVG'
    ]
  },
  cloud_save: {
    title: 'Save Projects & Brand Presets',
    subtitle:
      'Keep your typography settings, color palettes, and client variants organized while you work.',
    benefits: [
      'One-click reopen in Studio on any device',
      'Organize client logos, tattoo drafts & merch runs',
      'Unlimited local drafts with Pro Export Pass'
    ]
  },
  general: {
    title: 'Upgrade to the $4.99 Pro Export Pass',
    subtitle:
      'One-time payment, zero auto-renewal. Unlock 20 HD AI Render Credits plus 30-day unlimited outlined SVG, 4K transparent PNG, and 300DPI thermal stencil exports.',
    benefits: [
      '20 HD AI Render Credits (never expire)',
      'True outlined Vector SVG & 4K 300DPI transparent PNG',
      'Commercial & POD usage rights included'
    ]
  }
}

export function canUseProExports(plan: PlanTier, _expiresAt?: string | null): boolean {
  return plan === 'pro'
}

export function getPlanById(planId: PlanTier): PricingPlan {
  return PRICING_PLANS.find(p => p.id === planId) ?? PRICING_PLANS[0]
}

export function normalizePlanTier(plan: unknown): PlanTier {
  if (plan === 'pro' || plan === 'starter' || plan === 'studio') return 'pro'
  return 'free'
}
