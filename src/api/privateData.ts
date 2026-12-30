import type { Query, QueryClient } from '@tanstack/react-query'
import { logger } from '../lib/logger'
import { forgetOtherMembers, forgetThisDevice } from '../lib/memberStorage'
import { listCoverKeys, listKeys } from './listKeys'
import { adminKeys, ADMIN_DESK_KEY } from './adminKeys'
import { hiddenPictureKeys } from './media'
import { holdsHiddenRecipe, recipeKeys } from './recipes'
import { sessionStore, type Session, type SessionStore } from './sessionStore'
import { twoFactorKeys } from './twoFactor'

/**
 * Lists, what they hold, their photos and the second factor are private to one member, and a device may be shared:
 * nothing of one member may be on screen for the next. The query cache is therefore emptied of
 * everything private whenever the person changes hands (see `bindPrivateData`).
 */
const PRIVATE_ROOTS: readonly unknown[] = [
  listKeys.all[0],
  listCoverKeys.all[0],
  twoFactorKeys.all[0],
  hiddenPictureKeys.all[0],
  adminKeys.all[0],
  ADMIN_DESK_KEY[0],
]

function isPrivateQuery({ queryKey }: Pick<Query, 'queryKey'>): boolean {
  return PRIVATE_ROOTS.includes(queryKey[0])
}

/**
 * Recipes are public, except an answer that shows its author or an administrator one that is hidden. One on its way
 * was asked with their token too, and nobody knows yet what it holds.
 */
function showsHiddenRecipe({ queryKey, state }: Pick<Query, 'queryKey' | 'state'>): boolean {
  return (
    queryKey[0] === recipeKeys.all[0] &&
    (state.fetchStatus === 'fetching' || holdsHiddenRecipe(state.data))
  )
}

/**
 * Empties them and tells whoever is showing one (a page still mounted): a query that is merely
 * removed from the cache would stay on screen, with its data, until its component renders again.
 */
export function clearPrivateQueries(queryClient: QueryClient, refetch: boolean): void {
  // Read again by whoever shows it, as anybody may.
  void queryClient.resetQueries({ predicate: showsHiddenRecipe })
  const predicate = isPrivateQuery
  if (refetch) {
    void queryClient.resetQueries({ predicate })
    return
  }
  // Nobody is signed in: a mounted page is emptied, and asks for nothing it could not be given.
  queryClient
    .getQueryCache()
    .findAll({ predicate })
    .forEach((query) => {
      query.reset()
    })
}

/** Only the photos: what the lists say can stay on screen under the session dialog, the photos cannot. */
export function clearPrivatePhotos(queryClient: QueryClient): void {
  // The token is already gone: asking for them again could only earn a 401 each.
  queryClient
    .getQueryCache()
    .findAll({
      predicate: ({ queryKey }) =>
        queryKey[0] === listCoverKeys.all[0] || queryKey[0] === hiddenPictureKeys.all[0],
    })
    .forEach((query) => {
      query.reset()
    })
}

/** A rename keeps the same member (and their private data); a sign-in after an expiry does not count as the same. */
function isSameMember(before: Session, next: Session): boolean {
  return before.status === 'member' && next.status === 'member' && before.userId === next.userId
}

type SessionSource = Pick<SessionStore, 'subscribe' | 'getSnapshot'>

/**
 * Keeps the private data in step with the session, **before** the screens render with the new one
 * (the store tells its listeners synchronously, and React renders afterwards):
 *
 * - the session ends (sign-out, or « Se reconnecter » of the session dialog): everything private goes;
 * - someone signs in: everything private goes too (the previous member's data is never the next one's),
 *   and what other members left on the device (drafts) is forgotten;
 * - the session expires: the page stays under its dialog with what it shows, **except the photos**,
 *   which are private and are not shown to anyone without a session.
 *
 * Answers the function that stops it.
 */
export function bindPrivateData(queryClient: QueryClient, session: SessionSource): () => void {
  let previous: Session = session.getSnapshot()
  return session.subscribe(() => {
    const next = session.getSnapshot()
    const before = previous
    previous = next
    if (next.status === 'expired') {
      clearPrivatePhotos(queryClient)
      logger.info('The private photos were dropped: the session is over')
    } else if (next.status === 'visitor' && before.status !== 'visitor') {
      clearPrivateQueries(queryClient, false)
      logger.info('The private data was dropped: the session ended')
    } else if (next.status === 'member' && !isSameMember(before, next)) {
      clearPrivateQueries(queryClient, true)
      const forgotten = forgetOtherMembers(next.userId)
      logger.info('The private data was dropped: someone signed in', { draftsForgotten: forgotten })
    }
  })
}

/**
 * The account was deleted: nothing of it may stay in this tab or on this device. The session ends
 * (the token is gone), **every** query goes, public ones included (the feed still holds the
 * member's recipes, which no longer exist), and so does everything the site kept in the browser's
 * storage: drafts, the list being made, cooking steps, quantities.
 */
export function forgetDeletedAccount(queryClient: QueryClient): void {
  sessionStore.signOut()
  queryClient.clear()
  const forgotten = forgetThisDevice()
  logger.info('The deleted account was forgotten on this device', { keysForgotten: forgotten })
}
