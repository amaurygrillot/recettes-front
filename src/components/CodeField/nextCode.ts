/** The digits of an authenticator application's code. */
export const CODE_LENGTH = 6

/**
 * What the six cells hold after a keystroke, a paste or the phone's suggestion turned `current` into `raw`.
 * Whatever is not a digit is dropped (« 482 913 »), and a whole code pasted after a few digits replaces them.
 * `restart`: the code was refused, so the first keystroke starts a new one.
 */
export function nextCode(current: string, raw: string, restart: boolean): string {
  const digits = raw.replace(/\D/g, '')
  const erased = current.startsWith(digits)
  if (restart && erased) return ''
  const added = digits.startsWith(current) ? digits.slice(current.length) : digits
  const replaces = restart || added.length >= CODE_LENGTH
  return (replaces ? added : digits).slice(0, CODE_LENGTH)
}
