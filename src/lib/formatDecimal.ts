/** The back end stores ingredient quantities to the thousandth. */
export const AMOUNT_DECIMALS = 3

const twoDecimals = new Intl.NumberFormat('fr', { maximumFractionDigits: 2 })
const amountDecimals = new Intl.NumberFormat('fr', { maximumFractionDigits: AMOUNT_DECIMALS })

/** A number as French writes it, with two decimals at most: « 1,5 », « 1 500 ». */
export function formatDecimal(value: number): string {
  return twoDecimals.format(value)
}

/** An ingredient amount, as finely as it can be stored: « 0,125 ». */
export function formatAmount(value: number): string {
  return amountDecimals.format(value)
}
