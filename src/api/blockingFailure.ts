import type { ApiFailure, ApiRequestError } from './failure'

/**
 * The failure that leaves a page with nothing to show: nothing was ever read, or the answer says that what
 * was read is gone or no longer theirs. Any other failure to read it again (a lost connection, a server in
 * trouble) keeps what is on the screen: the cook goes on with the recipe, the author with the form.
 */
export function blockingFailure(query: {
  data: unknown
  error: ApiRequestError | null
}): ApiFailure | undefined {
  const failure = query.error?.failure
  if (failure === undefined) return undefined
  const takenAway = failure.kind === 'not-found' || failure.kind === 'forbidden'
  return query.data === undefined || takenAway ? failure : undefined
}
