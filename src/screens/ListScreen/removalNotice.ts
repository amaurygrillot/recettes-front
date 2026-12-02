import { memberKey } from '../../lib/memberStorage'

/** What the lost session refused: taking a recipe out, or putting it back with « Annuler ». */
export type RefusedChange = 'removal' | 'return'

const key = (userId: string) => memberKey(userId, 'list-removal')
const note = (listId: string, change: RefusedChange) => `${change}:${listId}`

/**
 * Remembers, for the member and across a new sign-in in the same tab, that a change to this list was
 * refused because the session had ended: it is not sent again, the page says so when they are back (L17).
 */
export function keepRefusedChange(userId: string, listId: string, change: RefusedChange): void {
  try {
    window.sessionStorage.setItem(key(userId), note(listId, change))
  } catch {
    // Without storage nothing says it afterwards: the recipes of the list are there to be seen.
  }
}

/** What was refused for this list, if anything: read once, then forgotten. */
export function takeRefusedChange(userId: string, listId: string): RefusedChange | undefined {
  try {
    const stored = window.sessionStorage.getItem(key(userId))
    const change = (['removal', 'return'] as const).find((one) => note(listId, one) === stored)
    if (change !== undefined) window.sessionStorage.removeItem(key(userId))
    return change
  } catch {
    return undefined
  }
}
