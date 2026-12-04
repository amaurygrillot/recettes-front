import { exactProduct } from './exactProduct'
import { formatDecimal } from './formatDecimal'

// The units are written by an administrator: they are told apart by what a line shows, the
// abbreviation or else the name. Any other unit (spoon, pinch, clove…) is counted like pieces.
const SMALL_METRIC = new Set([
  'g',
  'gramme',
  'grammes',
  'ml',
  'millilitre',
  'millilitres',
  'cl',
  'centilitre',
  'centilitres',
])
const LARGE_METRIC = new Set([
  'kg',
  'kilo',
  'kilos',
  'kilogramme',
  'kilogrammes',
  'l',
  'litre',
  'litres',
])

const QUARTERS = ['', '¼', '½', '¾']
/** Between a whole number and its fraction: « 1 ½ » is never cut in two by the end of a line. */
const NO_BREAK_SPACE = '\u{a0}'

/** Grams and millilitres: to 5 from 100, to the unit from 10, to the half under 10, never nothing. */
function roundSmallMetric(amount: number): number {
  if (amount >= 100) return Math.round(amount / 5) * 5
  if (amount >= 10) return Math.round(amount)
  return Math.max(1, Math.round(amount * 2)) / 2
}

/** Spoons and pieces: to the nearest quarter, written as a fraction, a quarter at least. */
function formatQuarters(amount: number): string {
  const quarters = Math.max(1, Math.round(amount * 4))
  const whole = Math.floor(quarters / 4)
  return [whole > 0 ? formatDecimal(whole) : '', QUARTERS[quarters % 4]]
    .filter(Boolean)
    .join(NO_BREAK_SPACE)
}

/**
 * The amount of an ingredient line multiplied by `factor`, rounded as a cook would measure it and
 * written the French way. No unit is converted. `unit` is what the line shows (« g », « pincée »),
 * nothing for a counted ingredient.
 */
export function scaleQuantity(quantity: number, unit: string | undefined, factor: number): string {
  // At × 1 the amount is shown as stored, and nothing stays nothing.
  if (factor === 1 || quantity === 0) return formatDecimal(quantity)
  const amount = exactProduct(quantity, factor)
  const label = unit?.trim().toLowerCase() ?? ''
  if (SMALL_METRIC.has(label)) return formatDecimal(roundSmallMetric(amount))
  // Two decimals at most (`formatDecimal`), and a hundredth at least.
  if (LARGE_METRIC.has(label)) return formatDecimal(Math.max(0.01, amount))
  return formatQuarters(amount)
}
