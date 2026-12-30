import { useMutation } from '@tanstack/react-query'
import { api } from './client'
import { ApiRequestError } from './failure'
import type { components } from './schema'
import { startSession } from './startSession'
import { unwrap, unwrapEmpty } from './unwrap'

export type Credentials = components['schemas']['AuthenticationRequest']
/** The second step of a login: the token its first step answered, and a code of the member. */
export type LoginCode = components['schemas']['LoginCodeRequest']

/**
 * What an accepted password still needs: a code, or (an administrator without a second factor, once the server
 * wants one) setting it up. The token is a secret valid 15 minutes: in memory only, never logged nor stored.
 */
export interface NextLoginStep {
  readonly step: 'code-needed' | 'setup-needed'
  readonly twoFactorToken: string
}

export type LoginOutcome = { readonly step: 'signed-in' } | NextLoginStep

const SIGNED_IN: LoginOutcome = { step: 'signed-in' }

const NEXT_STEPS = {
  'two-factor-required': 'code-needed',
  'two-factor-setup-required': 'setup-needed',
} as const

/** The back end says « not yet » as a `403`; for whoever logs in, it is a step and not a failure. */
function nextStep(error: unknown): NextLoginStep | undefined {
  if (!(error instanceof ApiRequestError)) return undefined
  const { failure } = error
  if (failure.kind !== 'forbidden') return undefined
  const { reason, twoFactorToken } = failure
  if (reason !== 'two-factor-required' && reason !== 'two-factor-setup-required') return undefined
  return twoFactorToken === undefined ? undefined : { step: NEXT_STEPS[reason], twoFactorToken }
}

/** Both steps of a login answer the JWT as a bare `text/plain` body, not JSON. */
async function login(credentials: Credentials): Promise<LoginOutcome> {
  try {
    startSession(await unwrap(api.POST('/auth/login', { body: credentials, parseAs: 'text' })))
    return SIGNED_IN
  } catch (error) {
    const next = nextStep(error)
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
