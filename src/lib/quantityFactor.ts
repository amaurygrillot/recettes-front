import { exactProduct } from './exactProduct'

/**
 * One factor adapts the amounts of a recipe, from × ¼ to × 10, whether it was chosen as a yield
 * (« 6 personnes ») or as a ratio (« × 1,5 »). The rules are in docs/quantity-scaling.md.
 */
export const MIN_FACTOR = 0.25
export const MAX_FACTOR = 10

/** What the author says a recipe makes: 4 « personnes », 12 « biscuits ». */
export interface BaseYield {
  count: number
  word: string
}

/** What was chosen, in the tab used last: this, and not the factor, is what is remembered. */
export type QuantitySetting =
  { kind: 'original' } | { kind: 'count'; count: number } | { kind: 'ratio'; ratio: number }

/** The recipe as its author wrote it (× 1). */
export const ORIGINAL: QuantitySetting = { kind: 'original' }

export function countSetting(count: number, baseCount: number): QuantitySetting {
  return count === baseCount ? ORIGINAL : { kind: 'count', count }
}

/** A ratio is kept to the two decimals it is shown with. */
export function ratioSetting(ratio: number): QuantitySetting {
  const rounded = Math.round(ratio * 100) / 100
  return rounded === 1 ? ORIGINAL : { kind: 'ratio', ratio: rounded }
}

export function factorOf(setting: QuantitySetting, baseCount: number | undefined): number {
  switch (setting.kind) {
    case 'original':
      return 1
    case 'ratio':
      return setting.ratio
    case 'count':
      return baseCount === undefined ? 1 : setting.count / baseCount
  }
}

/** The yields that stay between × ¼ and × 10: from 1 to 40 for a recipe for 4. */
export function countRange(baseCount: number): { min: number; max: number } {
  return {
    min: Math.max(1, Math.ceil(baseCount * MIN_FACTOR)),
    max: Math.floor(baseCount * MAX_FACTOR),
  }
}

/**
 * A setting kept from before, held against the recipe as it is now: the original one when it no
 * longer applies (the author changed or removed the base yield).
 */
export function applicableSetting(
  setting: QuantitySetting,
  baseCount: number | undefined,
): QuantitySetting {
  switch (setting.kind) {
    case 'original':
      return ORIGINAL
    case 'ratio':
      return setting.ratio >= MIN_FACTOR && setting.ratio <= MAX_FACTOR
        ? ratioSetting(setting.ratio)
        : ORIGINAL
    case 'count': {
      if (baseCount === undefined) return ORIGINAL
      const { min, max } = countRange(baseCount)
      return setting.count >= min && setting.count <= max
        ? countSetting(setting.count, baseCount)
        : ORIGINAL
    }
  }
}

/** The yield before any rounding: a chosen one as it is, so that no division can blur it. */
function unroundedCount(setting: QuantitySetting, baseCount: number): number {
  return setting.kind === 'count'
    ? setting.count
    : exactProduct(baseCount, factorOf(setting, baseCount))
}

/** The whole yield to show, and whether it is exact or only « environ ». Never « environ 0 ». */
export function yieldCount(
  setting: QuantitySetting,
  baseCount: number,
): { count: number; exact: boolean } {
  const unrounded = unroundedCount(setting, baseCount)
  const nearest = Math.round(unrounded)
  return { count: Math.max(1, nearest), exact: unrounded === nearest }
}

/** Where « − » and « + » lead: the next whole yield on each side, when it is within the bounds. */
export function adjacentCounts(
  setting: QuantitySetting,
  baseCount: number,
): { less: number | undefined; more: number | undefined } {
  const unrounded = unroundedCount(setting, baseCount)
  const { min, max } = countRange(baseCount)
  const less = Math.ceil(unrounded) - 1
  const more = Math.floor(unrounded) + 1
  return { less: less >= min ? less : undefined, more: more <= max ? more : undefined }
}
