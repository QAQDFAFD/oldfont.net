export function toRomanNumeral(num: number): string {
  if (!Number.isInteger(num) || num <= 0 || num >= 4000) return ''
  const table: [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I']
  ]
  let remaining = num
  let result = ''
  for (const [value, symbol] of table) {
    while (remaining >= value) {
      result += symbol
      remaining -= value
    }
  }
  return result
}

export function formatDateAsRomanNumerals(
  dateStr: string,
  format: 'mdy' | 'dmy' | 'ymd' = 'mdy',
  separator = ' · '
): string {
  const match = dateStr.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (!match) return ''
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return ''

  const rYear = toRomanNumeral(year)
  const rMonth = toRomanNumeral(month)
  const rDay = toRomanNumeral(day)
  if (!rYear || !rMonth || !rDay) return ''

  if (format === 'dmy') return [rDay, rMonth, rYear].join(separator)
  if (format === 'ymd') return [rYear, rMonth, rDay].join(separator)
  return [rMonth, rDay, rYear].join(separator)
}
