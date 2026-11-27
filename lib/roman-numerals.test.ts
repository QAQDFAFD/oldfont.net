import { describe, expect, it } from 'vitest'
import { formatDateAsRomanNumerals, toRomanNumeral } from './roman-numerals'

describe('roman numeral tattoo date converter', () => {
  it('converts standard integers to Roman numerals', () => {
    expect(toRomanNumeral(1998)).toBe('MCMXCVIII')
    expect(toRomanNumeral(2026)).toBe('MMXXVI')
    expect(toRomanNumeral(4)).toBe('IV')
    expect(toRomanNumeral(0)).toBe('')
  })

  it('formats ISO dates in MDY and DMY styles', () => {
    expect(formatDateAsRomanNumerals('1998-05-14', 'mdy')).toBe('V · XIV · MCMXCVIII')
    expect(formatDateAsRomanNumerals('1998-05-14', 'dmy', ' - ')).toBe('XIV - V - MCMXCVIII')
    expect(formatDateAsRomanNumerals('invalid-date')).toBe('')
  })
})
