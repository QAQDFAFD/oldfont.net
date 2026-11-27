export type TextEffectStylePreset =
  | 'gold-foil'
  | 'carved-wood'
  | 'gothic-chrome'
  | 'aged-letterpress'
  | 'crimson-wax'
  | '90s-neon'
  | 'embroidered-patch'
  | 'stone-engraving'

export type FontCategory =
  | 'all'
  | 'gothic'
  | 'tattoo'
  | 'vintage'
  | 'calligraphy'
  | 'typewriter'
  | 'western'
  | 'retro'

export type SurfacePresetId =
  | 'parchment'
  | 'transparent'
  | 'newspaper'
  | 'chalkboard'
  | 'velvet'
  | 'wanted'
  | 'win95'
  | 'custom'

export type InkPresetId =
  | 'antique-ink'
  | 'gold-foil'
  | 'crimson-seal'
  | 'parchment-ivory'
  | 'chrome-90s'
  | 'copper-rust'
  | 'custom'

export type CurveMode = 'straight' | 'arch-up' | 'arch-down' | 'wave' | 'circle-badge'

export type FrameMode =
  | 'none'
  | 'vintage-flourish'
  | 'gothic-border'
  | 'wanted-poster'
  | 'tattoo-ribbon'
  | 'stamp-circle'
  | 'win95-window'

export type TextEffectMode =
  | 'flat'
  | 'letterpress'
  | 'vintage-shadow'
  | 'retro-3d'
  | 'outline-only'
  | 'tattoo-stencil'

export type SurfacePreset = {
  id: SurfacePresetId
  label: string
  bg: string
  defaultInk: string
  borderColor?: string
  pattern?: 'paper' | 'newsprint' | 'checker' | 'window95' | 'wanted'
}

export const SURFACE_PRESETS: SurfacePreset[] = [
  { id: 'parchment', label: 'Parchment', bg: '#f7f4eb', defaultInk: '#1f2937', pattern: 'paper' },
  { id: 'transparent', label: 'Transparent (Pro)', bg: 'transparent', defaultInk: '#1f2937', pattern: 'checker' },
  { id: 'newspaper', label: '1920s Newsprint', bg: '#efe9d8', defaultInk: '#1a1815', borderColor: '#3a352c', pattern: 'newsprint' },
  { id: 'wanted', label: 'Wanted Poster', bg: '#ebd7b2', defaultInk: '#2f1f12', borderColor: '#6b4226', pattern: 'wanted' },
  { id: 'velvet', label: 'Gothic Velvet', bg: '#141118', defaultInk: '#f4ece1', borderColor: '#b08d57' },
  { id: 'chalkboard', label: 'Chalkboard', bg: '#1d2422', defaultInk: '#f3f4f6' },
  { id: 'win95', label: 'Windows 95', bg: '#c0c0c0', defaultInk: '#000080', pattern: 'window95' },
  { id: 'custom', label: 'Custom Color', bg: '#f7f4eb', defaultInk: '#1f2937' }
]

export type InkPreset = {
  id: InkPresetId
  label: string
  color: string
  gradientStops?: [string, string, string]
}

export const INK_PRESETS: InkPreset[] = [
  { id: 'antique-ink', label: 'Antique Ink', color: '#1f2937' },
  { id: 'gold-foil', label: 'Gold Foil', color: '#c59b47', gradientStops: ['#f6e29c', '#c59b47', '#7b581b'] },
  { id: 'crimson-seal', label: 'Crimson Wax', color: '#8b1e24', gradientStops: ['#c93b42', '#8b1e24', '#4d0f13'] },
  { id: 'parchment-ivory', label: 'Ivory Cream', color: '#f8f4e8' },
  { id: 'chrome-90s', label: '90s Chrome', color: '#4b5563', gradientStops: ['#eef2f7', '#6b7280', '#1e3a8a'] },
  { id: 'copper-rust', label: 'Aged Copper', color: '#9a4f2b', gradientStops: ['#e09f7d', '#9a4f2b', '#4e2412'] }
]

export const CURVE_OPTIONS: { id: CurveMode; label: string }[] = [
  { id: 'straight', label: 'Straight' },
  { id: 'arch-up', label: 'Arch Up' },
  { id: 'arch-down', label: 'Arch Down' },
  { id: 'wave', label: 'Ribbon Wave' },
  { id: 'circle-badge', label: 'Badge Arc' }
]

export const FRAME_OPTIONS: { id: FrameMode; label: string }[] = [
  { id: 'none', label: 'No Frame' },
  { id: 'vintage-flourish', label: 'Vintage Flourish' },
  { id: 'gothic-border', label: 'Gothic Crest' },
  { id: 'wanted-poster', label: 'Wanted Poster' },
  { id: 'tattoo-ribbon', label: 'Tattoo Banner' },
  { id: 'stamp-circle', label: 'Heritage Seal' },
  { id: 'win95-window', label: '90s Window' }
]

export const EFFECT_OPTIONS: { id: TextEffectMode; label: string }[] = [
  { id: 'flat', label: 'Crisp Ink' },
  { id: 'letterpress', label: 'Letterpress' },
  { id: 'vintage-shadow', label: 'Drop Shadow' },
  { id: 'retro-3d', label: 'Retro 3D' },
  { id: 'outline-only', label: 'Outline' },
  { id: 'tattoo-stencil', label: 'Tattoo Stencil' }
]

export const FONT_CATEGORIES_BY_ID: Record<string, FontCategory[]> = {
  inter: ['vintage'],
  cormorant: ['vintage', 'calligraphy'],
  cinzel: ['vintage', 'tattoo'],
  unifraktur: ['gothic', 'tattoo'],
  medieval: ['gothic', 'tattoo'],
  pirata: ['gothic', 'tattoo'],
  fell: ['vintage'],
  almendra: ['vintage', 'gothic'],
  typewriter: ['typewriter', 'tattoo', 'retro'],
  'almendra-regular': ['vintage', 'gothic'],
  'almendra-display': ['vintage', 'gothic'],
  'cormorant-unicase': ['vintage'],
  'cinzel-plain': ['vintage', 'tattoo'],
  'unifraktur-maguntia': ['gothic', 'tattoo'],
  texturina: ['gothic', 'tattoo'],
  'uncial-antiqua': ['gothic', 'vintage'],
  'inknut-antiqua': ['vintage'],
  grenze: ['gothic'],
  'grenze-gotisch': ['gothic', 'tattoo'],
  astloch: ['gothic'],
  bokor: ['gothic'],
  'germania-one': ['gothic', 'tattoo'],
  metamorphous: ['gothic'],
  rye: ['western', 'retro'],
  sancreek: ['western', 'retro'],
  'abril-fatface': ['retro', 'vintage'],
  'crimson-text': ['vintage'],
  'eb-garamond': ['vintage'],
  'libre-baskerville': ['vintage'],
  merriweather: ['vintage'],
  'playfair-display': ['vintage', 'calligraphy'],
  arvo: ['retro', 'vintage'],
  lora: ['vintage'],
  rokkitt: ['retro', 'western'],
  'josefin-slab': ['retro', 'vintage'],
  cardo: ['vintage'],
  vollkorn: ['vintage'],
  'eagle-lake': ['calligraphy', 'tattoo'],
  'jim-nightshade': ['calligraphy', 'tattoo'],
  meddon: ['calligraphy', 'tattoo'],
  'monsieur-la-doulaise': ['calligraphy', 'tattoo'],
  vt323: ['retro'],
  'press-start': ['retro'],
  silkscreen: ['retro'],
  'times-new-roman': ['vintage', 'retro'],
  'comic-sans': ['retro'],
  'courier-new': ['typewriter', 'retro'],
  verdana: ['retro'],
  tahoma: ['retro'],
  georgia: ['vintage', 'retro'],
  arial: ['retro'],
  impact: ['retro']
}

export const LOCAL_FONT_FILE_BY_ID: Record<string, string> = {
  'unifraktur-maguntia': 'OldEnglish-Charset-UnifrakturMaguntia.ttf',
  unifraktur: 'UnifrakturCook-Bold.ttf',
  pirata: 'PirataOne-Regular.ttf',
  almendra: 'AlmendraSC-Regular.ttf',
  typewriter: 'SpecialElite-Regular.ttf',
  texturina: 'Texturina-Regular.ttf',
  'uncial-antiqua': 'UncialAntiqua-Regular.ttf',
  'grenze-gotisch': 'GrenzeGotisch-Regular.ttf',
  'germania-one': 'GermaniaOne-Regular.ttf',
  rye: 'Rye-Regular.ttf',
  sancreek: 'Sancreek-Regular.ttf',
  'abril-fatface': 'AbrilFatface-Regular.ttf',
  'playfair-display': 'PlayfairDisplay-Regular.ttf',
  'eb-garamond': 'EBGaramond-Regular.ttf',
  cinzel: 'CinzelDecorative-Regular.ttf',
  'eagle-lake': 'EagleLake-Regular.ttf',
  meddon: 'Meddon-Regular.ttf',
  'monsieur-la-doulaise': 'MonsieurLaDoulaise-Regular.ttf',
  vt323: 'VT323-Regular.ttf',
  'press-start': 'PressStart2P-Regular.ttf',
  astloch: 'Astloch-Regular.ttf',
  bokor: 'Bokor-Regular.ttf',
  cormorant: 'CormorantGaramond-Regular.ttf'
}
