/**
 * `a × b` without the last digits the machine gets wrong: it finds 31.499999999999996 in 45 × 0.7,
 * which would round that half the wrong way. Six decimals are more than any amount needs.
 */
export function exactProduct(a: number, b: number): number {
  return Number((a * b).toFixed(6))
}
