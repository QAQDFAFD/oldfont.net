export type RgbaImage = {
  data: Uint8ClampedArray
  width: number
  height: number
}

export type KeyBackgroundMode = 'black' | 'white'

export type AlphaMatteOptions = {
  background: KeyBackgroundMode
  /** Luminance distance from the key color (0-255) fully treated as background. */
  threshold?: number
  /** Extra luminance range (0-255) over which alpha ramps from 0 to 1 (edge feathering). */
  feather?: number
  /** Remove key-color spill from semi-transparent edge pixels. */
  decontaminate?: boolean
}

export type AlphaMatteResult = {
  image: RgbaImage
  background: KeyBackgroundMode
  transparentPixels: number
  opaquePixels: number
  featheredPixels: number
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

/**
 * Keys out a pure black (#000000) or pure white (#FFFFFF) studio backdrop and
 * produces a transparent PNG-ready RGBA buffer with soft edge feathering and
 * spill decontamination. Pure function — safe to unit test without a DOM.
 */
export function keySolidBackgroundToTransparent(
  input: RgbaImage,
  options: AlphaMatteOptions
): AlphaMatteResult {
  const { data, width, height } = input
  const threshold = Math.max(0, Math.min(254, options.threshold ?? 16))
  const feather = Math.max(1, options.feather ?? 58)
  const decontaminate = options.decontaminate ?? true
  const keyLum = options.background === 'black' ? 0 : 255
  const out = new Uint8ClampedArray(data.length)

  let transparentPixels = 0
  let opaquePixels = 0
  let featheredPixels = 0

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const srcAlpha = data[i + 3]
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const distance = Math.abs(luminance - keyLum)
    let alpha = Math.max(0, Math.min(1, (distance - threshold) / feather))
    alpha *= srcAlpha / 255

    if (alpha <= 0.001) {
      out[i] = 0
      out[i + 1] = 0
      out[i + 2] = 0
      out[i + 3] = 0
      transparentPixels += 1
      continue
    }

    if (alpha >= 0.999) {
      out[i] = r
      out[i + 1] = g
      out[i + 2] = b
      out[i + 3] = 255
      opaquePixels += 1
      continue
    }

    featheredPixels += 1
    let fr = r
    let fg = g
    let fb = b
    if (decontaminate) {
      const bg = options.background === 'black' ? 0 : 255
      fr = (r - bg * (1 - alpha)) / alpha
      fg = (g - bg * (1 - alpha)) / alpha
      fb = (b - bg * (1 - alpha)) / alpha
    }
    out[i] = clampByte(fr)
    out[i + 1] = clampByte(fg)
    out[i + 2] = clampByte(fb)
    out[i + 3] = clampByte(alpha * 255)
  }

  return {
    image: { data: out, width, height },
    background: options.background,
    transparentPixels,
    opaquePixels,
    featheredPixels
  }
}
