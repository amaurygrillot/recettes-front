const decimal = new Intl.NumberFormat('fr', { maximumFractionDigits: 2 })

/** A number as French writes it, with two decimals at most: « 1,5 », « 1 500 ». */
export function formatDecimal(value: number): string {
  return decimal.format(value)
}
