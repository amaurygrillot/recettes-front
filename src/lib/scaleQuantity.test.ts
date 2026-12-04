import { describe, expect, it } from 'vitest'
import { scaleQuantity } from './scaleQuantity'

/** The no-break space French writes in « 1 500 » reads as a plain space here. */
const scaled = (quantity: number, unit: string | undefined, factor: number) =>
  scaleQuantity(quantity, unit, factor).replace(/\s/g, ' ')

describe('scaleQuantity', () => {
  describe('at × 1', () => {
    it.each([
      [125, 'g', '125'],
      [23, 'g', '23'],
      [0.125, 'l', '0,125'],
      [0.333, 'c. à s.', '0,333'],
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
        [125, 1.5, '188'],
        [125, 1.3, '163'],
        [290, 1.3, '377'],
        [101, 1.01, '102'],
        [30, 0.75, '23'],
        [10, 9.94, '99'],
        [12.5, 1.5, '18,8'],
        [2.25, 5, '11,25'],
      ])(
        'from 10, rounds %s × %s as finely as the amount was written: %s',
        (quantity, factor, written) => {
          expect(scaled(quantity, unit, factor)).toBe(written)
        },
      )

      it.each([
        [3, 0.5, '1,5'],
        [1, 0.25, '0,3'],
        [3, 1.4, '4,2'],
        [2.2, 2, '4,4'],
        [2.25, 1.5, '3,38'],
      ])('under 10, keeps one decimal at least: %s × %s is %s', (quantity, factor, written) => {
        expect(scaled(quantity, unit, factor)).toBe(written)
      })

      it('never rounds an amount down to nothing', () => {
        expect(scaled(0.1, unit, 0.25)).toBe('0,1')
      })
    },
  )

  describe.each(['kg', 'l', 'L', 'kilogramme', 'litres', 'kilo'])('in « %s »', (unit) => {
    it.each([
      [1, 1.3, '1,3'],
      [1, 1.333, '1,333'],
      [1.5, 1.15, '1,725'],
      [0.75, 1.5, '1,125'],
      [1, 2, '2'],
    ])('is precise to the thousandth: %s × %s is %s', (quantity, factor, written) => {
      expect(scaled(quantity, unit, factor)).toBe(written)
    })

    it('never rounds an amount down to nothing', () => {
      expect(scaled(0.001, unit, 0.25)).toBe('0,001')
    })
  })

  describe.each([undefined, 'c. à s.', 'c. à c.', 'pincée', 'gousse', 'sachet'])(
    'counted in « %s »',
    (unit) => {
      it.each([
        [1, 1.3, '1,3'],
        [1, 1.5, '1,5'],
        [1, 1.25, '1,3'],
        [3, 1.3, '3,9'],
        [1, 0.25, '0,3'],
        [4, 1.25, '5'],
        [0.5, 1.3, '0,65'],
        [1.5, 1.5, '2,25'],
        [0.25, 0.25, '0,063'],
        [1000, 1.5, '1 500'],
      ])('rounds %s × %s with one decimal more than written: %s', (quantity, factor, written) => {
        expect(scaled(quantity, unit, factor)).toBe(written)
      })

      // The back end stores thousandths: nothing is written finer.
      it('stops at the thousandth', () => {
        expect(scaled(0.333, unit, 1.1)).toBe('0,366')
        expect(scaled(0.001, unit, 0.25)).toBe('0,001')
      })
    },
  )

  it.each(['g', 'kg', undefined])('leaves a zero quantity at zero (« %s »)', (unit) => {
    expect(scaled(0, unit, 2)).toBe('0')
  })

  // 45 × 0.7 is 31.499999999999996 for the machine, and 0.575 × 100 is 57.49999999999999: both
  // are halves, which round up.
  it.each([
    [45, 0.7, '32'],
    [0.23, 2.5, '0,58'],
    [0.29, 0.5, '0,15'],
  ])(
    'does not let the last digit the machine gets wrong tip a half: %s g × %s is %s g',
    (quantity, factor, written) => {
      expect(scaled(quantity, 'g', factor)).toBe(written)
    },
  )

  it('converts no unit: grams stay grams, centilitres stay centilitres', () => {
    expect(scaled(500, 'g', 3)).toBe('1 500')
    expect(scaled(50, 'cl', 2)).toBe('100')
  })
})
