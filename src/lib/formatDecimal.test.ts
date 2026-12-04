import { describe, expect, it } from 'vitest'
import { formatDecimal } from './formatDecimal'

describe('formatDecimal', () => {
  it.each([
    [2, '2'],
    [1.5, '1,5'],
    [0.75, '0,75'],
    [5 / 3, '1,67'],
    [1500, '1 500'],
  ])('writes %s the French way, with two decimals at most', (value, written) => {
    expect(formatDecimal(value).replace(/\s/g, ' ')).toBe(written)
  })
})
