const french = new Intl.NumberFormat('fr')

/** « 1 240 ». */
export function formatNumber(value: number): string {
  return french.format(value)
}
