import { describe, expect, it } from 'vitest'
import { exactProduct } from './exactProduct'

describe('exactProduct', () => {
  it.each([
    [45, 0.7, 31.5],
    [25, 0.58, 14.5],
    [10, 0.7, 7],
    [3, 5 / 3, 5],
    [250, 1.25, 312.5],
  ])('multiplies %s by %s without the machine’s last digit: %s', (a, b, product) => {
    expect(exactProduct(a, b)).toBe(product)
  })
})
