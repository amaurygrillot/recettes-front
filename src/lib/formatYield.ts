import { formatDecimal } from './formatDecimal'

/**
 * How much a recipe makes, in words: « 6 personnes », « environ 2 personnes ». The word is written
 * as its author typed it, whatever the number (see docs/quantity-scaling.md).
 */
export function formatYield(count: number, exact: boolean, word: string): string {
  return `${exact ? '' : 'environ '}${count} ${word}`
}

/** « × 1,5 », which the end of a line of text never cuts in two. */
export function formatTimes(factor: number): string {
  return `×\u{a0}${formatDecimal(factor)}`
}
