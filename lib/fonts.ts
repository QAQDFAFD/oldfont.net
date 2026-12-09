import {
  Cormorant_Unicase,
  Cinzel,
  Cinzel_Decorative,
  UnifrakturCook,
  Special_Elite,
  MedievalSharp,
  Pirata_One,
  IM_Fell_DW_Pica,
  Almendra,
  Almendra_Display,
  Almendra_SC,
  Abril_Fatface,
  Crimson_Text,
  EB_Garamond,
  Libre_Baskerville,
  Merriweather,
  Playfair_Display,
  Texturina,
  Uncial_Antiqua,
  Inknut_Antiqua,
  Grenze,
  Grenze_Gotisch,
  Astloch,
  Bokor,
  Germania_One,
  Metamorphous,
  Rye,
  Sancreek,
  Arvo,
  Lora,
  Rokkitt,
  Josefin_Slab,
  Cardo,
  Vollkorn,
  Eagle_Lake,
  Jim_Nightshade,
  Meddon,
  Monsieur_La_Doulaise,
  VT323,
  Press_Start_2P,
  Silkscreen
} from 'next/font/google'
import localFont from 'next/font/local'
import { bodyFont, displayFont, coreFontVariables } from '@/lib/core-fonts'

export { bodyFont, displayFont, coreFontVariables }

export const gothicFont = Cinzel_Decorative({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-gothic'
})

export const blackletterFont = UnifrakturCook({
  preload: false,
  subsets: ['latin'],
  weight: '700',
  display: 'swap',
  variable: '--font-blackletter'
})

export const typewriterFont = Special_Elite({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-typewriter'
})

export const oldEnglishishFont = localFont({
  preload: false,
  src: '../public/fonts/OldEnglishish-Regular.ttf',
  variable: '--font-old-englishish',
  fallback: ['serif'],
  display: 'swap'
})

export const unifrakturMaguntiaFont = localFont({
  preload: false,
  src: '../public/fonts/OldEnglish-Charset-UnifrakturMaguntia.ttf',
  variable: '--font-unifraktur-maguntia',
  fallback: ['cursive'],
  display: 'swap'
})

export const medievalFont = MedievalSharp({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-medieval'
})

export const pirataFont = Pirata_One({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-pirata'
})

export const fellEnglishFont = IM_Fell_DW_Pica({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  variable: '--font-fell',
  display: 'swap'
})

export const almendraFont = Almendra_SC({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-almendra'
})

export const almendraRegularFont = Almendra({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-almendra-regular'
})

export const almendraDisplayFont = Almendra_Display({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-almendra-display'
})

export const cormorantUnicaseFont = Cormorant_Unicase({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-cormorant-unicase'
})

export const cinzelFont = Cinzel({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-cinzel'
})

export const texturinaFont = Texturina({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-texturina'
})

export const uncialAntiquaFont = Uncial_Antiqua({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-uncial-antiqua'
})

export const inknutAntiquaFont = Inknut_Antiqua({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-inknut-antiqua'
})

export const grenzeFont = Grenze({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-grenze'
})

export const grenzeGotischFont = Grenze_Gotisch({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-grenze-gotisch'
})

export const astlochFont = Astloch({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-astloch'
})

export const bokorFont = Bokor({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-bokor'
})

export const germaniaOneFont = Germania_One({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-germania-one'
})

export const metamorphousFont = Metamorphous({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-metamorphous'
})

export const ryeFont = Rye({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-rye'
})

export const sancreekFont = Sancreek({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-sancreek'
})

export const abrilFatfaceFont = Abril_Fatface({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-abril-fatface'
})

export const crimsonTextFont = Crimson_Text({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-crimson-text'
})

export const ebGaramondFont = EB_Garamond({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-eb-garamond'
})

export const libreBaskervilleFont = Libre_Baskerville({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-libre-baskerville'
})

export const merriweatherFont = Merriweather({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-merriweather'
})

export const playfairDisplayFont = Playfair_Display({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-playfair-display'
})

export const arvoFont = Arvo({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-arvo'
})

export const loraFont = Lora({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-lora'
})

export const rokkittFont = Rokkitt({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-rokkitt'
})

export const josefinSlabFont = Josefin_Slab({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-josefin-slab'
})

export const cardoFont = Cardo({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-cardo'
})

export const vollkornFont = Vollkorn({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-vollkorn'
})

export const eagleLakeFont = Eagle_Lake({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-eagle-lake'
})

export const jimNightshadeFont = Jim_Nightshade({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-jim-nightshade'
})

export const meddonFont = Meddon({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-meddon'
})

export const monsieurLaDoulaiseFont = Monsieur_La_Doulaise({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-monsieur-la-doulaise'
})

export const vt323Font = VT323({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-vt323'
})

export const pressStartFont = Press_Start_2P({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-press-start'
})

export const silkscreenFont = Silkscreen({
  preload: false,
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-silkscreen'
})

export type FontOption = {
  id: string
  label: string
  fontFamily: string
}

export const fontOptions: FontOption[] = [
  { id: 'inter', label: 'Classic Sans (Inter)', fontFamily: 'var(--font-body), sans-serif' },
  { id: 'cormorant', label: 'Elegant Serif (Cormorant)', fontFamily: 'var(--font-display), serif' },
  { id: 'cinzel', label: 'Vintage Caps (Cinzel Decorative)', fontFamily: 'var(--font-gothic), serif' },
  { id: 'unifraktur', label: 'Old English (UnifrakturCook)', fontFamily: 'var(--font-blackletter), cursive' },
  { id: 'medieval', label: 'Medieval Sharp', fontFamily: 'var(--font-medieval), cursive' },
  { id: 'pirata', label: 'Pirata One (Gothic)', fontFamily: 'var(--font-pirata), cursive' },
  { id: 'fell', label: 'IM Fell DW Pica (Classic)', fontFamily: 'var(--font-fell), serif' },
  { id: 'almendra', label: 'Almendra SC (Vintage)', fontFamily: 'var(--font-almendra), serif' },
  { id: 'typewriter', label: 'Typewriter (Special Elite)', fontFamily: 'var(--font-typewriter), monospace' },
  { id: 'almendra-regular', label: 'Almendra (Regular)', fontFamily: 'var(--font-almendra-regular), serif' },
  { id: 'almendra-display', label: 'Almendra Display', fontFamily: 'var(--font-almendra-display), serif' },
  { id: 'cormorant-unicase', label: 'Cormorant Unicase', fontFamily: 'var(--font-cormorant-unicase), serif' },
  { id: 'cinzel-plain', label: 'Cinzel (Roman)', fontFamily: 'var(--font-cinzel), serif' },
  { id: 'unifraktur-maguntia', label: 'Unifraktur Maguntia', fontFamily: 'var(--font-unifraktur-maguntia), cursive' },
  { id: 'texturina', label: 'Texturina (Blackletter)', fontFamily: 'var(--font-texturina), serif' },
  { id: 'uncial-antiqua', label: 'Uncial Antiqua', fontFamily: 'var(--font-uncial-antiqua), serif' },
  { id: 'inknut-antiqua', label: 'Inknut Antiqua', fontFamily: 'var(--font-inknut-antiqua), serif' },
  { id: 'grenze', label: 'Grenze (Gothic)', fontFamily: 'var(--font-grenze), serif' },
  { id: 'grenze-gotisch', label: 'Grenze Gotisch', fontFamily: 'var(--font-grenze-gotisch), serif' },
  { id: 'astloch', label: 'Astloch (Blackletter)', fontFamily: 'var(--font-astloch), cursive' },
  { id: 'bokor', label: 'Bokor (Old English)', fontFamily: 'var(--font-bokor), serif' },
  { id: 'germania-one', label: 'Germania One (Gothic)', fontFamily: 'var(--font-germania-one), serif' },
  { id: 'metamorphous', label: 'Metamorphous (Fantasy)', fontFamily: 'var(--font-metamorphous), cursive' },
  { id: 'rye', label: 'Rye (Wood Type)', fontFamily: 'var(--font-rye), serif' },
  { id: 'sancreek', label: 'Sancreek (Western)', fontFamily: 'var(--font-sancreek), serif' },
  { id: 'abril-fatface', label: 'Abril Fatface (Display)', fontFamily: 'var(--font-abril-fatface), serif' },
  { id: 'crimson-text', label: 'Crimson Text (Classic)', fontFamily: 'var(--font-crimson-text), serif' },
  { id: 'eb-garamond', label: 'EB Garamond (Classic)', fontFamily: 'var(--font-eb-garamond), serif' },
  { id: 'libre-baskerville', label: 'Libre Baskerville', fontFamily: 'var(--font-libre-baskerville), serif' },
  { id: 'merriweather', label: 'Merriweather (Classic)', fontFamily: 'var(--font-merriweather), serif' },
  { id: 'playfair-display', label: 'Playfair Display (Elegant)', fontFamily: 'var(--font-playfair-display), serif' },
  { id: 'arvo', label: 'Arvo (Slab Serif)', fontFamily: 'var(--font-arvo), serif' },
  { id: 'lora', label: 'Lora (Serif)', fontFamily: 'var(--font-lora), serif' },
  { id: 'rokkitt', label: 'Rokkitt (Slab)', fontFamily: 'var(--font-rokkitt), serif' },
  { id: 'josefin-slab', label: 'Josefin Slab (Vintage)', fontFamily: 'var(--font-josefin-slab), serif' },
  { id: 'cardo', label: 'Cardo (Classic)', fontFamily: 'var(--font-cardo), serif' },
  { id: 'vollkorn', label: 'Vollkorn (Classic)', fontFamily: 'var(--font-vollkorn), serif' },
  { id: 'eagle-lake', label: 'Eagle Lake (Calligraphy)', fontFamily: 'var(--font-eagle-lake), cursive' },
  { id: 'jim-nightshade', label: 'Jim Nightshade (Script)', fontFamily: 'var(--font-jim-nightshade), cursive' },
  { id: 'meddon', label: 'Meddon (Script)', fontFamily: 'var(--font-meddon), cursive' },
  { id: 'monsieur-la-doulaise', label: 'Monsieur La Doulaise', fontFamily: 'var(--font-monsieur-la-doulaise), cursive' },
  { id: 'vt323', label: 'VT323 (Old Computer Terminal)', fontFamily: 'var(--font-vt323), monospace' },
  { id: 'press-start', label: 'Press Start 2P (8-bit Pixel)', fontFamily: 'var(--font-press-start), monospace' },
  { id: 'silkscreen', label: 'Silkscreen (Pixel Web)', fontFamily: 'var(--font-silkscreen), monospace' },
  // System fonts: rendered from the visitor's device, like on the early web.
  { id: 'times-new-roman', label: 'Times New Roman (System)', fontFamily: "'Times New Roman', Times, serif" },
  { id: 'comic-sans', label: 'Comic Sans MS (System)', fontFamily: "'Comic Sans MS', 'Comic Sans', 'Chalkboard SE', cursive" },
  { id: 'courier-new', label: 'Courier New (System)', fontFamily: "'Courier New', Courier, monospace" },
  { id: 'verdana', label: 'Verdana (System)', fontFamily: 'Verdana, Geneva, sans-serif' },
  { id: 'tahoma', label: 'Tahoma (System)', fontFamily: 'Tahoma, Verdana, sans-serif' },
  { id: 'georgia', label: 'Georgia (System)', fontFamily: 'Georgia, serif' },
  { id: 'arial', label: 'Arial (System)', fontFamily: 'Arial, Helvetica, sans-serif' },
  { id: 'impact', label: 'Impact (System)', fontFamily: "Impact, 'Arial Black', sans-serif" }
]

export const studioFontVariables = [
  gothicFont.variable,
  blackletterFont.variable,
  typewriterFont.variable,
  oldEnglishishFont.variable,
  medievalFont.variable,
  pirataFont.variable,
  fellEnglishFont.variable,
  almendraFont.variable,
  almendraRegularFont.variable,
  almendraDisplayFont.variable,
  cormorantUnicaseFont.variable,
  cinzelFont.variable,
  unifrakturMaguntiaFont.variable,
  texturinaFont.variable,
  uncialAntiquaFont.variable,
  inknutAntiquaFont.variable,
  grenzeFont.variable,
  grenzeGotischFont.variable,
  astlochFont.variable,
  bokorFont.variable,
  germaniaOneFont.variable,
  metamorphousFont.variable,
  ryeFont.variable,
  sancreekFont.variable,
  abrilFatfaceFont.variable,
  crimsonTextFont.variable,
  ebGaramondFont.variable,
  libreBaskervilleFont.variable,
  merriweatherFont.variable,
  playfairDisplayFont.variable,
  arvoFont.variable,
  loraFont.variable,
  rokkittFont.variable,
  josefinSlabFont.variable,
  cardoFont.variable,
  vollkornFont.variable,
  eagleLakeFont.variable,
  jimNightshadeFont.variable,
  meddonFont.variable,
  monsieurLaDoulaiseFont.variable,
  vt323Font.variable,
  pressStartFont.variable,
  silkscreenFont.variable
].join(' ')

export const fontVariables = [coreFontVariables, studioFontVariables].join(' ')
