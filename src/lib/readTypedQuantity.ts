/** What is being typed in a field that takes a number within bounds. */
export type TypedQuantity =
  | { kind: 'valid'; value: number }
  /** Empty, or stopped at the comma: the rest is still to come. */
  | { kind: 'unfinished' }
  /** Under the bounds, where the next digit may bring it in (« 2 » on the way to « 24 »). */
  | { kind: 'below' }
  /** Over the bounds, or not a number. */
  | { kind: 'refused' }

/** `whole`: a number of people or pieces. `decimal`: a ratio, with the comma or the point. */
export type TypedFormat = 'whole' | 'decimal'

const UNFINISHED: Record<TypedFormat, RegExp> = { whole: /^$/, decimal: /^(?:\d*[.,])?$/ }
const NUMBER: Record<TypedFormat, RegExp> = {
  whole: /^\d+$/,
  decimal: /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/,
}

export function readTypedQuantity(
  text: string,
  range: { min: number; max: number },
  format: TypedFormat,
): TypedQuantity {
  const typed = text.trim()
  if (UNFINISHED[format].test(typed)) {
    // « 25, » is already too big: no decimal will bring it back.
    return Number.parseInt(typed, 10) > range.max ? { kind: 'refused' } : { kind: 'unfinished' }
  }
  if (!NUMBER[format].test(typed)) return { kind: 'refused' }
  const value = Number(typed.replace(',', '.'))
  if (value > range.max) return { kind: 'refused' }
  return value < range.min ? { kind: 'below' } : { kind: 'valid', value }
}
