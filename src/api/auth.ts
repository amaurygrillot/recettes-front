import { useMutation } from '@tanstack/react-query'
import { api } from './client'
import { ApiRequestError } from './failure'
import type { components } from './schema'
import { sessionStore } from './sessionStore'
import { unwrap, unwrapEmpty } from './unwrap'

export type Credentials = components['schemas']['AuthenticationRequest']
/** The second step of a login: the token its first step answered, and a code of the member. */
export type LoginCode = components['schemas']['LoginCodeRequest']

/** The right password either logs in, or is only the first step: the account also asks for a code. */
export type LoginOutcome =
  | { readonly step: 'signed-in' }
  /** The token is a secret valid 15 minutes: kept in memory only, never logged nor stored. */
  | { readonly step: 'code-needed'; readonly twoFactorToken: string }

const SIGNED_IN: LoginOutcome = { step: 'signed-in' }

/** Both steps of a login answer the JWT as a bare `text/plain` body, not JSON: read here, once. */
function startSession(token: string): void {
  if (sessionStore.signIn(token.trim())) return
  throw new ApiRequestError({
    kind: 'unexpected',
    status: 200,
    detail: 'The back end answered with a token the app cannot read',
  })
}

/** The back end says « a code is needed » as a `403`; for whoever logs in, it is a step and not a failure. */
function codeNeeded(error: unknown): LoginOutcome | undefined {
  if (!(error instanceof ApiRequestError)) return undefined
  const { failure } = error
  if (failure.kind !== 'forbidden' || failure.reason !== 'two-factor-required') return undefined
  const { twoFactorToken } = failure
  return twoFactorToken === undefined ? undefined : { step: 'code-needed', twoFactorToken }
}

async function login(credentials: Credentials): Promise<LoginOutcome> {
  try {
    startSession(await unwrap(api.POST('/auth/login', { body: credentials, parseAs: 'text' })))
    return SIGNED_IN
  } catch (error) {
    const next = codeNeeded(error)
    if (next === undefined) throw error
    return next
  }
}

async function loginWithCode(body: LoginCode): Promise<void> {
  startSession(await unwrap(api.POST('/auth/login/code', { body, parseAs: 'text' })))
}

/** Logs in and starts the session, or answers what its second step needs. */
export function useLogin() {
  return useMutation({ mutationFn: login })
}

/** The second step: a code of the application or a recovery code starts the session. */
export function useLoginWithCode() {
  return useMutation({ mutationFn: loginWithCode })
}

/** Always succeeds with the same answer, whether or not the address has an account. */
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) =>
      unwrapEmpty(api.POST('/auth/reinit-password', { body: { email } })),
  })
}
