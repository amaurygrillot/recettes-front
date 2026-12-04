import { exactProduct } from './exactProduct'
import { AMOUNT_DECIMALS, formatAmount } from './formatDecimal'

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

/** How many decimals a quantity was written with: 125 has none, 0,25 two. */
function writtenDecimals(quantity: number): number {
  let decimals = 0
  while (decimals < AMOUNT_DECIMALS && !Number.isInteger(exactProduct(quantity, 10 ** decimals))) {
    decimals += 1
  }
  return decimals
}

/**
 * The decimals an adapted amount keeps. Grams and millilitres are as precise as the quantity was
 * written, with one decimal at least under 10; kilos and litres go to the thousandth; whatever is
 * counted (pieces, spoons, pinches…) gets one decimal more than written.
 */
function decimalsFor(amount: number, quantity: number, unit: string): number {
  if (LARGE_METRIC.has(unit)) return AMOUNT_DECIMALS
  const written = writtenDecimals(quantity)
  if (SMALL_METRIC.has(unit)) return amount < 10 ? Math.max(written, 1) : written
  return Math.min(written + 1, AMOUNT_DECIMALS)
}

/** Halves up, and never down to nothing: one step of the last decimal at least. */
function roundTo(amount: number, decimals: number): number {
  const steps = 10 ** decimals
  return Math.max(1, Math.round(exactProduct(amount, steps))) / steps
}

/**
 * The amount of an ingredient line multiplied by `factor`, rounded as finely as a cook measures it
 * and written the French way. No unit is converted. `unit` is what the line shows (« g »,
 * « pincée »), nothing for a counted ingredient.
 */
export function scaleQuantity(quantity: number, unit: string | undefined, factor: number): string {
  // At × 1 the amount is shown as stored, and nothing stays nothing.
  if (factor === 1 || quantity === 0) return formatAmount(quantity)
  const amount = exactProduct(quantity, factor)
  const label = unit?.trim().toLowerCase() ?? ''
  return formatAmount(roundTo(amount, decimalsFor(amount, quantity, label)))
}
