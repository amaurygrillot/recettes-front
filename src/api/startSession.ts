import { ApiRequestError } from './failure'
import { sessionStore } from './sessionStore'

/** Starts the session of a token the back end has just given, or goes on with the current one under it. */
export function startSession(token: string): void {
  if (sessionStore.signIn(token.trim())) return
  throw new ApiRequestError({
    kind: 'unexpected',
    status: 200,
    detail: 'The back end answered with a token the app cannot read',
  })
}
