export type MatchedFontResult = {
  fontId: string
  name: string
  category: string
  confidence: number
  era: string
  reason: string
  hasLocalTtf: boolean
}

type FontCatalogSignature = {
  fontId: string
  name: string
  category: 'blackletter' | 'serif' | 'script' | 'typewriter' | 'western' | 'pixel'
  era: string
  weightBias: 'heavy' | 'medium' | 'light'
  reason: string
  hasLocalTtf: boolean
}

const FONT_SIGNATURES: FontCatalogSignature[] = [
  {
    fontId: 'unifraktur',
    name: 'UnifrakturCook (Old English)',
    category: 'blackletter',
    era: '16th–19th Century Fraktur',
    weightBias: 'heavy',
    reason: 'Dense diamond terminals and broken vertical strokes characteristic of Old English blackletter.',
    hasLocalTtf: true
  },
  {
    fontId: 'unifraktur-maguntia',
    name: 'Unifraktur Maguntia',
    category: 'blackletter',
    era: 'Classic German Fraktur',
    weightBias: 'heavy',
    reason: 'Traditional ornate blackletter caps paired with calligraphic angular lowercase stems.',
    hasLocalTtf: true
  },
  {
    fontId: 'texturina',
    name: 'Texturina',
    category: 'blackletter',
    era: 'Modern Gothic Revival',
    weightBias: 'medium',
    reason: 'Crisp gothic proportions with cleaner x-height legibility for tattoos and headlines.',
    hasLocalTtf: true
  },
  {
    fontId: 'pirata',
    name: 'Pirata One',
    category: 'blackletter',
    era: 'Nautical & Street Gothic',
    weightBias: 'heavy',
    reason: 'Condensed blackletter silhouette with aggressive wedge serifs.',
    hasLocalTtf: true
  },
  {
    fontId: 'fell',
    name: 'IM Fell DW Pica',
    category: 'serif',
    era: '1700s Colonial Press',
    weightBias: 'medium',
    reason: 'Organic ink-spread edges and classic Dutch/English book serif proportions.',
    hasLocalTtf: true
  },
  {
    fontId: 'playfair-display',
    name: 'Playfair Display',
    category: 'serif',
    era: '1800s Victorian Editorial',
    weightBias: 'medium',
    reason: 'High thick-to-thin stroke contrast and ball terminals suited to invitations and mastheads.',
    hasLocalTtf: true
  },
  {
    fontId: 'cinzel',
    name: 'Cinzel Decorative',
    category: 'serif',
    era: 'Classical Roman Inscription',
    weightBias: 'medium',
    reason: 'Flared monumental serifs with ornamental uppercase swashes.',
    hasLocalTtf: true
  },
  {
    fontId: 'rye',
    name: 'Rye (Wood Type)',
    category: 'western',
    era: '1880s Wild West Poster',
    weightBias: 'heavy',
    reason: 'Tuscan bifurcated slab serifs typical of vintage circus and wanted posters.',
    hasLocalTtf: true
  },
  {
    fontId: 'typewriter',
    name: 'Special Elite (Typewriter)',
    category: 'typewriter',
    era: '1930s–1950s Mechanical',
    weightBias: 'light',
    reason: 'Distressed monospaced typewriter ribbon texture with uneven ink density.',
    hasLocalTtf: true
  },
  {
    fontId: 'eagle-lake',
    name: 'Eagle Lake (Calligraphy)',
    category: 'script',
    era: 'Vintage Brush & Nib Script',
    weightBias: 'medium',
    reason: 'Connected diagonal strokes and sweeping ascenders with expressive calligraphic rhythm.',
    hasLocalTtf: true
  },
  {
    fontId: 'monsieur-la-doulaise',
    name: 'Monsieur La Doulaise',
    category: 'script',
    era: '19th Century Formal Copperplate',
    weightBias: 'light',
    reason: 'Slanted hairline loops and ceremonial wedding-script flourishes.',
    hasLocalTtf: true
  },
  {
    fontId: 'vt323',
    name: 'VT323 (Retro Terminal)',
    category: 'pixel',
    era: '1980s–1990s CRT Bitmap',
    weightBias: 'light',
    reason: 'Stepped pixel grid geometry reminiscent of early computer terminals.',
    hasLocalTtf: true
  }
]

export function heuristicMatchFonts(hint = '', inkDensity = 0.5): MatchedFontResult[] {
  const normalized = hint.toLowerCase()
  const scored = FONT_SIGNATURES.map(sig => {
    let score = 62
    if (/old english|blackletter|gothic|tattoo|chicano|metal|fraktur/.test(normalized) && sig.category === 'blackletter') {
      score += 29
    } else if (/script|calligraphy|wedding|cursive|signature/.test(normalized) && sig.category === 'script') {
      score += 29
    } else if (/typewriter|courier|letter|noir|1940/.test(normalized) && sig.category === 'typewriter') {
      score += 31
    } else if (/western|wanted|saloon|cowboy|poster/.test(normalized) && sig.category === 'western') {
      score += 30
    } else if (/pixel|retro|90s|arcade|terminal|dos/.test(normalized) && sig.category === 'pixel') {
      score += 31
    } else if (/vintage|serif|book|newspaper|antique|1800|victorian/.test(normalized) && sig.category === 'serif') {
      score += 28
    } else {
      if (inkDensity > 0.55 && sig.weightBias === 'heavy') score += 16
      else if (inkDensity < 0.35 && sig.weightBias === 'light') score += 14
      else if (sig.weightBias === 'medium') score += 12
    }
    return {
      fontId: sig.fontId,
      name: sig.name,
      category: sig.category,
      confidence: Math.min(96, score),
      era: sig.era,
      reason: sig.reason,
      hasLocalTtf: sig.hasLocalTtf
    }
  })

  return scored.sort((a, b) => b.confidence - a.confidence).slice(0, 5)
}

export function getAllMatchableFontIds(): string[] {
  return FONT_SIGNATURES.map(s => s.fontId)
}
