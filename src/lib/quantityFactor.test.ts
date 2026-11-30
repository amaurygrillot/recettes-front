import { describe, expect, it } from 'vitest'
import {
  adjacentCounts,
  applicableSetting,
  countRange,
  countSetting,
  factorOf,
  ORIGINAL,
  ratioSetting,
  yieldCount,
  type QuantitySetting,
} from './quantityFactor'

const count = (value: number): QuantitySetting => ({ kind: 'count', count: value })
const ratio = (value: number): QuantitySetting => ({ kind: 'ratio', ratio: value })

describe('countSetting', () => {
  it('keeps the chosen yield', () => {
    expect(countSetting(6, 4)).toEqual(count(6))
  })

  it('is the recipe as written when the yield is the base one', () => {
    expect(countSetting(4, 4)).toBe(ORIGINAL)
  })
})

describe('ratioSetting', () => {
  it('keeps the chosen ratio, to two decimals', () => {
    expect(ratioSetting(1.5)).toEqual(ratio(1.5))
    expect(ratioSetting(1.254)).toEqual(ratio(1.25))
  })

  it.each([1, 1.001])('is the recipe as written at %s', (value) => {
    expect(ratioSetting(value)).toBe(ORIGINAL)
  })
})

describe('factorOf', () => {
  it.each<[string, QuantitySetting, number | undefined, number]>([
    ['the recipe as written', ORIGINAL, 4, 1],
    ['a yield', count(6), 4, 1.5],
    ['a ratio', ratio(2), 4, 2],
    ['a ratio without a base yield', ratio(0.5), undefined, 0.5],
    // Nothing to compare the yield with.
    ['a yield without a base yield', count(6), undefined, 1],
  ])('is the factor of %s', (_what, setting, base, factor) => {
    expect(factorOf(setting, base)).toBe(factor)
  })
})

describe('countRange', () => {
  it.each([
    [4, 1, 40],
    [12, 3, 120],
    [6, 2, 60],
    [1, 1, 10],
    [999, 250, 9990],
  ])('goes from × ¼ to × 10 for a recipe of %s: %s to %s', (base, min, max) => {
    expect(countRange(base)).toEqual({ min, max })
  })
})

describe('applicableSetting', () => {
  it.each<[string, QuantitySetting, number | undefined]>([
    ['a yield in range', count(6), 4],
    ['the smallest yield', count(3), 12],
    ['the largest yield', count(120), 12],
    ['a ratio', ratio(10), 4],
    ['a ratio without a base yield', ratio(0.25), undefined],
  ])('keeps %s', (_what, setting, base) => {
    expect(applicableSetting(setting, base)).toEqual(setting)
  })

  it.each<[string, QuantitySetting, number | undefined]>([
    ['a yield with no base yield any more', count(6), undefined],
    ['a yield under × ¼ of the new base', count(2), 12],
    ['a yield over × 10 of the new base', count(41), 4],
    ['a yield that became the base one', count(6), 6],
    ['a ratio under the bounds', ratio(0.2), 4],
    ['a ratio over the bounds', ratio(11), 4],
    ['a ratio of one', ratio(1), 4],
  ])('drops %s', (_what, setting, base) => {
    expect(applicableSetting(setting, base)).toBe(ORIGINAL)
  })
})

describe('yieldCount', () => {
  it.each<[string, QuantitySetting, number, number, boolean]>([
    ['the recipe as written', ORIGINAL, 4, 4, true],
    ['a chosen yield', count(6), 4, 6, true],
    // 3 × (5 / 3) is not 5 for the machine, and the chosen yield must stay whole.
    ['a yield whose factor has no end', count(5), 3, 5, true],
    ['a ratio that falls on a whole yield', ratio(1.25), 4, 5, true],
    ['a ratio the machine rounds badly', ratio(0.7), 10, 7, true],
    ['a ratio that does not', ratio(0.6), 4, 2, false],
    ['a ratio nearer the number above', ratio(0.65), 4, 3, false],
    // 25 × 0.58 is 14.499999999999998 for the machine, and 15 × 4.1 is 61.49999999999999.
    ['a half the machine falls just short of', ratio(0.58), 25, 15, false],
    ['another one', ratio(4.1), 15, 62, false],
    // « environ 0 » would say nothing.
    ['a ratio under one whole', ratio(0.25), 1, 1, false],
  ])('counts %s', (_what, setting, base, value, exact) => {
    expect(yieldCount(setting, base)).toEqual({ count: value, exact })
  })
})

describe('adjacentCounts', () => {
  it.each<[string, QuantitySetting, number, number | undefined, number | undefined]>([
    ['the recipe as written', ORIGINAL, 4, 3, 5],
    ['the smallest yield', count(1), 4, undefined, 2],
    ['the largest yield', count(40), 4, 39, undefined],
    ['« environ 2 » (2,4)', ratio(0.6), 4, 2, 3],
    ['« environ 3 » (2,6)', ratio(0.65), 4, 2, 3],
    ['« environ 1 » under one whole', ratio(0.25), 1, undefined, 1],
    ['a ratio the machine rounds badly', ratio(0.7), 10, 6, 8],
    ['the smallest ratio', ratio(0.25), 4, undefined, 2],
    ['the largest ratio', ratio(10), 4, 39, undefined],
  ])('steps from %s', (_what, setting, base, less, more) => {
    expect(adjacentCounts(setting, base)).toEqual({ less, more })
  })
})
