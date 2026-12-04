import { describe, expect, it } from 'vitest'
import { formatAmount, formatDecimal } from './formatDecimal'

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

describe('formatAmount', () => {
  it.each([
    [2, '2'],
    [0.125, '0,125'],
    [1.725, '1,725'],
    [1500, '1 500'],
  ])('writes %s the French way, to the thousandth as it is stored', (value, written) => {
    expect(formatAmount(value).replace(/\s/g, ' ')).toBe(written)
  })
})
