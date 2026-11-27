export const MAX_UNICODE_TEXT_LENGTH = 2000

export type UnicodeFontStyle =
  | 'fraktur'
  | 'bold-fraktur'
  | 'script'
  | 'bold-script'
  | 'monospace'
  | 'small-caps'
  | 'double-struck'
  | 'serif-bold'
  | 'serif-italic'
  | 'serif-bold-italic'
  | 'sans-bold'
  | 'fullwidth'
  | 'circled'
  | 'squared'
  | 'gothic-cross'
  | 'medieval-crest'
  | 'tattoo-scroll'
  | 'spaced-caps'

export type UnicodeStyleCategory = 'all' | 'gothic' | 'script' | 'vintage' | 'retro' | 'ornate'

export const unicodeFontStyles: {
  id: UnicodeFontStyle
  label: string
  category: Exclude<UnicodeStyleCategory, 'all'>
  core?: boolean
}[] = [
  { id: 'fraktur', label: 'Old English', category: 'gothic', core: true },
  { id: 'bold-fraktur', label: 'Bold Old English', category: 'gothic', core: true },
  { id: 'script', label: 'Old Letter Script', category: 'script', core: true },
  { id: 'bold-script', label: 'Bold Script', category: 'script', core: true },
  { id: 'monospace', label: 'Typewriter', category: 'retro', core: true },
  { id: 'small-caps', label: 'Small Caps', category: 'vintage', core: true },
  { id: 'double-struck', label: 'Double-Struck Vintage', category: 'vintage' },
  { id: 'serif-bold', label: 'Antique Serif Bold', category: 'vintage' },
  { id: 'serif-italic', label: 'Classic Serif Italic', category: 'vintage' },
  { id: 'serif-bold-italic', label: 'Heritage Bold Italic', category: 'vintage' },
  { id: 'sans-bold', label: 'Retro Poster Bold', category: 'retro' },
  { id: 'fullwidth', label: '90s Web Fullwidth', category: 'retro' },
  { id: 'circled', label: 'Vintage Wax Seal', category: 'ornate' },
  { id: 'squared', label: 'Retro Block Stamp', category: 'retro' },
  { id: 'gothic-cross', label: 'Gothic Cross Fraktur', category: 'ornate' },
  { id: 'medieval-crest', label: 'Medieval Crest', category: 'ornate' },
  { id: 'tattoo-scroll', label: 'Tattoo Scroll Script', category: 'ornate' },
  { id: 'spaced-caps', label: 'Engraved Spaced Caps', category: 'vintage' }
]

export const UNICODE_ORNAMENTS = ['†', '✦', '⚜', '⚔', '♛', '☠', '❖', '꧁ ꧂', '★', '❦']

type AlphabetStyle = {
  upper: number
  lower: number
  digits?: number
  exceptions?: Record<string, number>
}

const alphabetStyles: Partial<Record<UnicodeFontStyle, AlphabetStyle>> = {
  fraktur: { upper: 0x1d504, lower: 0x1d51e, exceptions: { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 } },
  'bold-fraktur': { upper: 0x1d56c, lower: 0x1d586 },
  script: {
    upper: 0x1d49c,
    lower: 0x1d4b6,
    exceptions: {
      B: 0x212c,
      E: 0x2130,
      F: 0x2131,
      H: 0x210b,
      I: 0x2110,
      L: 0x2112,
      M: 0x2133,
      R: 0x211b,
      e: 0x212f,
      g: 0x210a,
      o: 0x2134
    }
  },
  'bold-script': { upper: 0x1d4d0, lower: 0x1d4ea },
  monospace: { upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
  'double-struck': {
    upper: 0x1d538,
    lower: 0x1d552,
    digits: 0x1d7d8,
    exceptions: { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 }
  },
  'serif-bold': { upper: 0x1d400, lower: 0x1d41a, digits: 0x1d7ce },
  'serif-italic': { upper: 0x1d434, lower: 0x1d44e, exceptions: { h: 0x210e } },
  'serif-bold-italic': { upper: 0x1d468, lower: 0x1d482 },
  'sans-bold': { upper: 0x1d5d4, lower: 0x1d5ee, digits: 0x1d7ec },
  circled: { upper: 0x24b6, lower: 0x24d0 },
  squared: { upper: 0x1f130, lower: 0x1f130 }
}

const smallCaps = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'

function convertAlphabet(text: string, spec: AlphabetStyle): string {
  return Array.from(text, character => {
    const code = character.codePointAt(0)!
    if (spec.exceptions?.[character]) return String.fromCodePoint(spec.exceptions[character])
    if (code >= 65 && code <= 90) return String.fromCodePoint(spec.upper + code - 65)
    if (code >= 97 && code <= 122) return String.fromCodePoint(spec.lower + code - 97)
    if (spec.digits && code >= 48 && code <= 57) return String.fromCodePoint(spec.digits + code - 48)
    return character
  }).join('')
}

function toSmallCaps(text: string): string {
  return Array.from(text, character => {
    const code = character.codePointAt(0)!
    return code >= 97 && code <= 122 ? smallCaps[code - 97] : character
  }).join('')
}

function toFullwidth(text: string): string {
  return Array.from(text, character => {
    if (character === ' ') return '\u3000'
    const code = character.codePointAt(0)!
    if (code >= 33 && code <= 126) return String.fromCodePoint(0xff01 + code - 33)
    return character
  }).join('')
}

export function toUnicodeFont(text: string, style: UnicodeFontStyle): string {
  if (!text) return ''
  if (style === 'small-caps') return toSmallCaps(text)
  if (style === 'spaced-caps') return Array.from(toSmallCaps(text)).join(' ')
  if (style === 'fullwidth') return toFullwidth(text)
  if (style === 'gothic-cross') {
    const converted = convertAlphabet(text, alphabetStyles.fraktur!)
    return text.trim() ? `† ${converted} †` : converted
  }
  if (style === 'medieval-crest') {
    const converted = convertAlphabet(text, alphabetStyles['bold-fraktur']!)
    return text.trim() ? `⚜ ${converted} ⚜` : converted
  }
  if (style === 'tattoo-scroll') {
    const converted = convertAlphabet(text, alphabetStyles['bold-script']!)
    return text.trim() ? `꧁ ${converted} ꧂` : converted
  }

  const spec = alphabetStyles[style]
  if (!spec) return text
  return convertAlphabet(text, spec)
}
