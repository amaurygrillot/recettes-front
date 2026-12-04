import { describe, expect, it } from 'vitest'
import { formatTimes, formatYield } from './formatYield'

describe('formatYield', () => {
  it.each([
    [6, true, 'personnes', '6 personnes'],
    [2, false, 'personnes', 'environ 2 personnes'],
    [24, true, 'biscuits', '24 biscuits'],
    // The word is written as its author typed it, whatever the number.
    [1, true, 'personnes', '1 personnes'],
  ])('writes %s (exact: %s) « %s »', (count, exact, word, written) => {
    expect(formatYield(count, exact, word)).toBe(written)
  })
})

describe('formatTimes', () => {
  it('writes a factor the French way, holding on to its « × »', () => {
    expect(formatTimes(1.5)).toBe('×\u{a0}1,5')
  })
})
