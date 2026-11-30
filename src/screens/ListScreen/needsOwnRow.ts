/**
 * What a phone's row holds between the way back and an action: past this many characters, or with a longer
 * word than this (it would break inside it), a name takes a row of its own under them. A button with its
 * word (« Terminé ») leaves much less room than the round « ⋯ ». The longest name stays within five lines (L4).
 */
const INLINE = {
  menu: { length: 60, word: 8 },
  button: { length: 10, word: 4 },
} as const

/** Whether a list's name cannot sit beside what is at the right of its header on a phone. */
export function needsOwnRow(name: string, beside: keyof typeof INLINE): boolean {
  const { length, word } = INLINE[beside]
  // A name may break at a space or after a hyphen.
  return name.length > length || name.split(/[\s-]+/).some((part) => part.length > word)
}
