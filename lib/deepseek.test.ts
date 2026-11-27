import { describe, expect, it } from 'vitest'
import { parseDeepSeekJson, stripMarkdownCodeFences } from '@/lib/deepseek'

describe('DeepSeek helpers', () => {
  it('strips markdown JSON fences cleanly', () => {
    const fenced = '```json\n{"fontId":"unifraktur","subtitle":"HERITAGE"}\n```'
    expect(stripMarkdownCodeFences(fenced)).toBe('{"fontId":"unifraktur","subtitle":"HERITAGE"}')
  })

  it('parses fenced and unfenced JSON payloads safely', () => {
    const parsed = parseDeepSeekJson<{ fontId: string }>('```json\n{"fontId":"pirata"}\n```')
    expect(parsed?.fontId).toBe('pirata')
    expect(parseDeepSeekJson('{invalid')).toBeNull()
  })
})
