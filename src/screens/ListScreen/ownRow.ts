/** What is at the right of a list's name in its header: the round « ⋯ », or a button with its word. */
export type Beside = 'menu' | 'button'

/** Where on a phone the name goes under the way back and that action: on none, the narrower ones, or all. */
export type OwnRow = 'never' | 'narrow' | 'always'

/**
 * Past `length` characters, or with a word longer than `always`, a name does not fit beside the action on any
 * phone; with a word longer than `narrow` it would break inside it on the narrower ones (under 390 px beside
 * « ⋯ », under 375 beside « Terminé »). A button with its word leaves much less room. The longest name stays
 * within five lines (L4).
 */
const LIMITS = {
  menu: { length: 60, narrow: 7, always: 8 },
  button: { length: 10, narrow: 3, always: 4 },
} as const

/** The room a word takes, in letters: capitals take about a quarter more. */
function roomOf(word: string): number {
  const capitals = word === word.toUpperCase() && word !== word.toLowerCase()
  return capitals ? word.length * 1.25 : word.length
}

export function ownRowOf(name: string, beside: Beside): OwnRow {
  const { length, narrow, always } = LIMITS[beside]
  // A name may break at a space or after a hyphen.
  const longest = Math.max(...name.split(/[\s-]+/).map(roomOf))
  if (name.length > length || longest > always) return 'always'
  return longest > narrow ? 'narrow' : 'never'
}
