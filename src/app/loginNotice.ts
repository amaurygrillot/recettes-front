import { useNavigate } from 'react-router'
import { signOut } from '../api/session'
import { logger } from '../lib/logger'
import { loginPath } from './paths'
import { strings } from './strings'

/**
 * Why the member was sent to the login screen by the app itself, said on top of the form. It travels
 * in the history entry's state, not in the address: nothing to bookmark, share or forge.
 */
export type LoginNotice = keyof typeof strings.loginNotices

interface LoginState {
  readonly loginNotice: LoginNotice
}

function isLoginNotice(value: unknown): value is LoginNotice {
  return typeof value === 'string' && Object.hasOwn(strings.loginNotices, value)
}

/** The notice a history entry's state carries, if it is one. */
export function loginNoticeOf(state: unknown): LoginNotice | undefined {
  if (typeof state !== 'object' || state === null || !('loginNotice' in state)) return undefined
  return isLoginNotice(state.loginNotice) ? state.loginNotice : undefined
}

/**
 * Ends the session on this device and goes to the login screen, which says why. For a session the
 * back end has already ended (a new password, « Me déconnecter partout »): the token would only
 * answer `401`. `returnTo` is where the login then brings the member back.
 */
export function useLeaveToLogin(): (notice: LoginNotice, returnTo?: string) => void {
  const navigate = useNavigate()
  return (notice, returnTo) => {
    logger.info('The session ended on the server: back to the login screen', { notice })
    signOut()
    const state: LoginState = { loginNotice: notice }
    void navigate(loginPath(returnTo), { replace: true, state })
  }
}
