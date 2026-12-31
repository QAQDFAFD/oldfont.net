import { describe, expect, it } from 'vitest'
import { keySolidBackgroundToTransparent, type RgbaImage } from '@/lib/alpha-matte'

function makeImage(pixels: Array<[number, number, number, number]>): RgbaImage {
  const data = new Uint8ClampedArray(pixels.length * 4)
  pixels.forEach((pixel, i) => {
    data.set(pixel, i * 4)
  })
  return { data, width: pixels.length, height: 1 }
}

describe('solid background alpha matte extraction', () => {
  it('keys out pure white (#FFFFFF) background and preserves dark foreground opacity', () => {
    const input = makeImage([
      [255, 255, 255, 255], // pure white bg -> transparent
      [10, 10, 10, 255], // dark foreground -> opaque
      [220, 220, 220, 255], // near-white edge -> feathered semi-transparent
      [255, 255, 255, 0] // already transparent stays transparent
    ])
    const result = keySolidBackgroundToTransparent(input, {
      background: 'white',
      threshold: 16,
      feather: 58
    })
    expect(result.background).toBe('white')
    expect(result.image.data[3]).toBe(0)
    expect(result.image.data[4 + 3]).toBe(255)
    const edgeAlpha = result.image.data[8 + 3]
    expect(edgeAlpha).toBeGreaterThan(0)
    expect(edgeAlpha).toBeLessThan(255)
    expect(result.image.data[12 + 3]).toBe(0)
    expect(result.transparentPixels).toBe(2)
    expect(result.opaquePixels).toBe(1)
    expect(result.featheredPixels).toBe(1)
    // Decontamination removes white spill from semi-transparent edge pixels
    expect(result.image.data[8]).toBeLessThanOrEqual(220)
  })

  it('keys out pure black (#000000) background and decontaminates black spill', () => {
    const input = makeImage([
      [0, 0, 0, 255], // pure black bg -> transparent
      [240, 240, 240, 255], // bright foreground -> opaque
      [60, 60, 60, 255], // dark feathered edge
      [2, 2, 2, 255] // below threshold -> transparent
    ])
    const result = keySolidBackgroundToTransparent(input, {
      background: 'black',
      threshold: 16,
      feather: 58,
      decontaminate: true
    })
    expect(result.image.data[3]).toBe(0)
    expect(result.image.data[4 + 3]).toBe(255)
    const edgeAlpha = result.image.data[8 + 3]
    expect(edgeAlpha).toBeGreaterThan(0)
    expect(edgeAlpha).toBeLessThan(255)
    // Decontaminated foreground is brighter than the observed edge pixel
    expect(result.image.data[8]).toBeGreaterThan(60)
    expect(result.image.data[12 + 3]).toBe(0)
  })

  it('supports disabling spill decontamination without mutating input', () => {
    const input = makeImage([[60, 60, 60, 255]])
    const snapshot = Array.from(input.data)
    const result = keySolidBackgroundToTransparent(input, {
      background: 'black',
      threshold: 16,
      feather: 58,
      decontaminate: false
    })
    expect(result.image.data[0]).toBe(60)
    expect(result.image.data[3]).toBeLessThan(255)
    expect(Array.from(input.data)).toEqual(snapshot)
  })
})
