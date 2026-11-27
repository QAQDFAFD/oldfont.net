export type EraStyleId =
  | 'shakespearean'
  | 'medieval'
  | 'victorian'
  | 'wild-west'
  | 'noir-1940s'
  | 'web-90s'

export const ERA_REWRITE_OPTIONS: {
  id: EraStyleId
  label: string
  subtitle: string
  recommendedFontId: string
}[] = [
  { id: 'shakespearean', label: 'Shakespearean (1600s)', subtitle: 'Thee, thou & poetic verse', recommendedFontId: 'fell' },
  { id: 'medieval', label: 'Medieval Proclamation', subtitle: 'Royal decree & blackletter tone', recommendedFontId: 'unifraktur' },
  { id: 'victorian', label: 'Victorian Invitation', subtitle: 'Formal 1880s etiquette', recommendedFontId: 'playfair-display' },
  { id: 'wild-west', label: 'Wild West Poster', subtitle: 'Wanted flyer & frontier grit', recommendedFontId: 'rye' },
  { id: 'noir-1940s', label: '1940s Noir Telegram', subtitle: 'Typewriter detective dispatch', recommendedFontId: 'typewriter' },
  { id: 'web-90s', label: '1997 Webmaster', subtitle: 'Guestbook & early dial-up', recommendedFontId: 'vt323' }
]

const SHAKESPEARE_REPLACEMENTS: [RegExp, string][] = [
  [/\byou are\b/gi, 'thou art'],
  [/\byou have\b/gi, 'thou hast'],
  [/\byour\b/gi, 'thy'],
  [/\byou\b/gi, 'thee'],
  [/\bhello\b/gi, 'Hail'],
  [/\bhi\b/gi, 'Well met'],
  [/\bfriend\b/gi, 'good fellow'],
  [/\bmy\b/gi, 'mine'],
  [/\bis\b/gi, 'be'],
  [/\bvery\b/gi, 'most'],
  [/\bnow\b/gi, 'ere long'],
  [/\bforever\b/gi, 'unto eternity']
]

export function rewriteForEraFallback(input: string, era: EraStyleId): string {
  const clean = input.trim()
  if (!clean) return ''

  if (era === 'shakespearean') {
    let text = clean
    for (const [pattern, replacement] of SHAKESPEARE_REPLACEMENTS) {
      text = text.replace(pattern, replacement)
    }
    return `Hark! ${text} — writ in fair and noble hand.`
  }

  if (era === 'medieval') {
    return `BY ROYAL DECREE: ${clean.toUpperCase()} — Sealed by Order of the Realm.`
  }

  if (era === 'victorian') {
    return `Most Cordially Presented: ${clean}. Respectfully Cordoned in Fine Stationary.`
  }

  if (era === 'wild-west') {
    return `WANTED · REWARD $500 · ${clean.toUpperCase()} · DEAD OR ALIVE.`
  }

  if (era === 'noir-1940s') {
    return `CASE FILE #42 // STOP. ${clean.toUpperCase()} // RAIN ON THE GLASS. END TELEGRAM.`
  }

  return `>>> WELCOME TO MY HOMEPAGE <<< ${clean} :: [Best viewed in 800x600 · Sign my Guestbook!]`
}
