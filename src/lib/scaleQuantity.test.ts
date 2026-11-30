import { describe, expect, it } from 'vitest'
import { scaleQuantity } from './scaleQuantity'

/** The no-break spaces French writes in « 1 ½ » and « 1 500 » read as plain spaces here. */
const readable = (text: string) => text.replace(/\s/g, ' ')
const scaled = (quantity: number, unit: string | undefined, factor: number) =>
  readable(scaleQuantity(quantity, unit, factor))

describe('scaleQuantity', () => {
  describe('at × 1', () => {
    it.each([
      [125, 'g', '125'],
      [23, 'g', '23'],
      [0.333, 'c. à s.', '0,33'],
      [1.2, undefined, '1,2'],
      [1500, 'g', '1 500'],
    ])('shows %s %s as it is stored, without rounding', (quantity, unit, written) => {
      expect(scaled(quantity, unit, 1)).toBe(written)
    })
  })

  describe.each(['g', 'ml', 'cl', 'gramme', 'Millilitre', 'centilitres', ' G '])(
    'in « %s »',
    (unit) => {
      it.each([
        // From 100: the multiple of 5.
        [125, 1.5, '190'],
        [250, 1.25, '315'],
        [250, 0.75, '190'],
        [101, 1.01, '100'],
        // From 10 to 99: the unit.
        [30, 0.75, '23'],
        [125, 0.75, '94'],
        [30, 1.25, '38'],
        [10, 9.94, '99'],
        // Under 10: the half, written with the comma.
        [5, 0.5, '2,5'],
        [3, 1.4, '4'],
        [2.2, 2, '4,5'],
      ])('rounds %s × %s to %s', (quantity, factor, written) => {
        expect(scaled(quantity, unit, factor)).toBe(written)
      })

      it('never rounds an amount down to nothing', () => {
        expect(scaled(0.5, unit, 0.25)).toBe('0,5')
      })
    },
  )

  describe.each(['kg', 'l', 'L', 'kilogramme', 'litres', 'kilo'])('in « %s »', (unit) => {
    it.each([
      [1, 0.75, '0,75'],
      [1, 2, '2'],
      [1, 1.333, '1,33'],
      [1.5, 1.5, '2,25'],
    ])('keeps two decimals at most: %s × %s is %s', (quantity, factor, written) => {
      expect(scaled(quantity, unit, factor)).toBe(written)
    })

    it('never rounds an amount down to nothing', () => {
      expect(scaled(0.01, unit, 0.25)).toBe('0,01')
    })
  })

  describe.each([undefined, 'c. à s.', 'c. à c.', 'pincée', 'gousse', 'sachet'])(
    'counted in « %s »',
    (unit) => {
      it.each([
        [3, 1.5, '4 ½'],
        [1, 1.5, '1 ½'],
        [1, 1.25, '1 ¼'],
        [3, 1.25, '3 ¾'],
        [1, 0.75, '¾'],
        [1, 0.6, '½'],
        [3, 0.6, '1 ¾'],
        [4, 0.6, '2 ½'],
        [2, 0.6, '1 ¼'],
        [4, 1.25, '5'],
        [1, 2, '2'],
        [1.1, 2, '2 ¼'],
        [1000, 1.5, '1 500'],
      ])('rounds %s × %s to the nearest quarter: %s', (quantity, factor, written) => {
        expect(scaled(quantity, unit, factor)).toBe(written)
      })

      it('never goes under a quarter', () => {
        expect(scaled(0.25, unit, 0.25)).toBe('¼')
      })
    },
  )

  it('keeps a fraction with its whole number on one line', () => {
    expect(scaleQuantity(3, undefined, 1.5)).toBe('4\u{a0}½')
  })

  it.each(['g', 'kg', undefined])('leaves a zero quantity at zero (« %s »)', (unit) => {
    expect(scaled(0, unit, 2)).toBe('0')
  })

  // 45 × 0.7 is 31.499999999999996 for the machine: it is 31.5, which rounds up.
  it('does not let the last digit the machine gets wrong tip a half the wrong way', () => {
    expect(scaled(45, 'g', 0.7)).toBe('32')
    expect(scaled(85, 'g', 7 / 10)).toBe('60')
  })

  it('converts no unit: grams stay grams, centilitres stay centilitres', () => {
    expect(scaled(500, 'g', 3)).toBe('1 500')
    expect(scaled(50, 'cl', 2)).toBe('100')
  })
})
