import { describe, expect, it } from 'vitest'
import {
  FREE_PREVIEW_PNG_WIDTH,
  FREE_PREVIEW_WATERMARK_TEXT,
  PRO_4K_DPI,
  PRO_4K_PNG_WIDTH,
  getTypographyPngSpec
} from '@/lib/typography-png'

describe('deterministic transparent typography PNG specs', () => {
  it('gives free users a 1200px watermarked preview and Pro users watermark-free 3840px 4K', () => {
    const free = getTypographyPngSpec(false)
    expect(free.width).toBe(FREE_PREVIEW_PNG_WIDTH)
    expect(free.width).toBe(1200)
    expect(free.watermark).toBe(true)
    expect(free.label).toMatch(/watermark/i)

    const pro = getTypographyPngSpec(true)
    expect(pro.width).toBe(PRO_4K_PNG_WIDTH)
    expect(pro.width).toBe(3840)
    expect(pro.watermark).toBe(false)
    expect(pro.dpi).toBe(PRO_4K_DPI)
    expect(pro.dpi).toBe(300)
    expect(FREE_PREVIEW_WATERMARK_TEXT).toContain('OldFont.net')
  })
})
