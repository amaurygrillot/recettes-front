/**
 * What a member leaves on this device (an unsaved form, a note to come back to a sheet) belongs to
 * that member: the member's id is part of every key, so on a shared device another member never reads
 * it, and it is forgotten when another member signs in. Storage can be blocked or full: nothing
 * here throws.
 */
const MEMBER_PREFIX = 'recettes.member.'

/**
 * Every key the site writes, in either storage, starts with this: the member's own (above), the
 * token (`api/sessionStore`), and what is kept for the device rather than for a member (the cooking
 * step, the quantities, the scroll hint of the cooking mode).
 */
const SITE_PREFIX = 'recettes.'

/** The key under which `what` is kept for the member `userId`. */
export function memberKey(userId: string, what: string): string {
  return `${MEMBER_PREFIX}${userId}.${what}`
}

/** Removes the keys that `goes` picks, in the tab and on the device. Answers how many went. */
function forget(goes: (key: string) => boolean): number {
  let forgotten = 0
  for (const open of [() => window.localStorage, () => window.sessionStorage]) {
    try {
      const storage = open()
      const keys = Array.from({ length: storage.length }, (_unused, index) => storage.key(index))
        .filter((key): key is string => key !== null)
        .filter(goes)
      keys.forEach((key) => {
        storage.removeItem(key)
      })
      forgotten += keys.length
    } catch {
      // Blocked storage keeps nothing, so there is nothing to forget.
    }
  }
  return forgotten
}

/** Drops everything the other members left, in the tab and on the device. Answers how many keys went. */
export function forgetOtherMembers(userId: string): number {
  const own = `${MEMBER_PREFIX}${userId}.`
  return forget((key) => key.startsWith(MEMBER_PREFIX) && !key.startsWith(own))
}

/**
 * Drops everything the site keeps on this device: what follows an account deletion, after which
 * nothing of the member may stay behind (`docs/account-deletion.md`). Answers how many keys went.
 */
export function forgetThisDevice(): number {
  return forget((key) => key.startsWith(SITE_PREFIX))
}
