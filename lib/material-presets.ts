export type MaterialPresetId =
  | 'antique-gold-foil'
  | 'liquid-chrome'
  | 'distressed-vintage-print'
  | 'carved-oak-brass'
  | 'gothic-engraved-silver'
  | 'wax-seal-parchment'

export type MaterialPreset = {
  id: MaterialPresetId
  label: string
  badge: string
  description: string
  prompt: string
  background: 'black' | 'white'
  backgroundHex: '#000000' | '#FFFFFF'
  referenceMode: 'white-on-black' | 'black-on-white'
  sampleImage: string
  sampleAlt: string
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    id: 'antique-gold-foil',
    label: 'Antique Gold Foil 3D',
    badge: 'Best Seller',
    description: '3D embossed antique gold foil with hammered metallic sheen.',
    prompt:
      'luxurious 3D embossed antique 24K gold foil lettering with hammered metal texture, raised beveled edges, warm specular highlights, subtle patina in the recesses, and dramatic museum studio lighting',
    background: 'black',
    backgroundHex: '#000000',
    referenceMode: 'white-on-black',
    sampleImage: '/samples/gold-foil-3d.webp',
    sampleAlt: 'Antique gold foil 3D lettering sample'
  },
  {
    id: 'liquid-chrome',
    label: 'Liquid Chrome Metal',
    badge: 'Streetwear',
    description: 'Y2K / streetwear mirror-liquid chrome reflections.',
    prompt:
      'heavy mirror-polished liquid chrome metal lettering with Y2K streetwear attitude, flowing molten mercurial reflections, razor-sharp silver specular highlights, deep black obsidian reflections, and crisp studio rim light',
    background: 'black',
    backgroundHex: '#000000',
    referenceMode: 'white-on-black',
    sampleImage: '/samples/liquid-chrome.webp',
    sampleAlt: 'Liquid chrome metal lettering sample'
  },
  {
    id: 'distressed-vintage-print',
    label: 'Distressed Vintage Print',
    badge: 'T-Shirt / POD',
    description: 'Cracked screen-print texture ready for vintage tees.',
    prompt:
      'authentic distressed vintage screen-printed lettering in dark charcoal and faded sepia ink with fine cracked texture, worn ink edges, subtle halftone grain, and genuine old T-shirt print feel',
    background: 'white',
    backgroundHex: '#FFFFFF',
    referenceMode: 'black-on-white',
    sampleImage: '/samples/distressed-vintage-print.webp',
    sampleAlt: 'Distressed vintage print lettering sample'
  },
  {
    id: 'carved-oak-brass',
    label: 'Carved Oak & Brass',
    badge: 'Tavern / Crest',
    description: 'Medieval carved oak wood inlaid with polished brass.',
    prompt:
      'medieval hand-carved aged dark oak wood lettering with visible wood grain, deep chisel bevels, and inlaid polished antique brass edges and accents catching warm directional tavern light',
    background: 'black',
    backgroundHex: '#000000',
    referenceMode: 'white-on-black',
    sampleImage: '/samples/carved-oak-brass.webp',
    sampleAlt: 'Carved oak and brass lettering sample'
  },
  {
    id: 'gothic-engraved-silver',
    label: 'Gothic Engraved Silver',
    badge: 'Dark / Metal',
    description: 'Dark gothic engraved silver relief with cold highlights.',
    prompt:
      'dark gothic engraved sterling silver lettering with deep relief carving, oxidized black recesses, cold metallic sheen, ornate chisel marks, and moody cathedral-style directional lighting',
    background: 'black',
    backgroundHex: '#000000',
    referenceMode: 'white-on-black',
    sampleImage: '/samples/gothic-engraved-silver.webp',
    sampleAlt: 'Gothic engraved silver lettering sample'
  },
  {
    id: 'wax-seal-parchment',
    label: 'Wax Seal & Parchment',
    badge: 'Heritage Seal',
    description: 'Crimson sealing-wax stamp with aged parchment accents.',
    prompt:
      'deep crimson sealing-wax embossed lettering with a raised melted rim, glossy wax highlights, subtle aged gold parchment trim on the letter edges, and rich heritage seal craft details',
    background: 'black',
    backgroundHex: '#000000',
    referenceMode: 'white-on-black',
    sampleImage: '/samples/wax-seal-parchment.webp',
    sampleAlt: 'Wax seal and parchment lettering sample'
  }
]

export const MATERIAL_PRESET_BY_ID: Record<MaterialPresetId, MaterialPreset> = Object.fromEntries(
  MATERIAL_PRESETS.map(preset => [preset.id, preset])
) as Record<MaterialPresetId, MaterialPreset>

export function isMaterialPresetId(value: unknown): value is MaterialPresetId {
  return typeof value === 'string' && value in MATERIAL_PRESET_BY_ID
}

export function getMaterialPreset(id: MaterialPresetId): MaterialPreset {
  return MATERIAL_PRESET_BY_ID[id]
}

export const MATERIAL_LETTERING_MAX_CHARS = 32
export const MATERIAL_LETTERING_SIZES = ['1K', '2K', '4K'] as const
export type MaterialRenderSize = (typeof MATERIAL_LETTERING_SIZES)[number]
