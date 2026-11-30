import { memberKey } from '../../lib/memberStorage'

const key = (userId: string) => memberKey(userId, 'list-removal')

/**
 * Remembers, for the member and across a new sign-in, that a removal from this list was refused because
 * the session had ended: it is not sent again, the page says so when they are back (L17).
 */
export function keepRefusedRemoval(userId: string, listId: string): void {
  try {
    window.localStorage.setItem(key(userId), listId)
  } catch {
    // Without storage nothing says it afterwards: the recipe is still in the list, to be seen.
  }
}

/** Whether a removal from this list was refused: read once, then forgotten. */
export function takeRefusedRemoval(userId: string, listId: string): boolean {
  try {
    if (window.localStorage.getItem(key(userId)) !== listId) return false
    window.localStorage.removeItem(key(userId))
    return true
  } catch {
    return false
  }
}
