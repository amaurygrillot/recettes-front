import type { NextLoginStep } from '../api/auth'
import { createHandoff } from '../lib/handoff'

/**
 * A login whose password is already accepted, started outside the login screen: a password change ends the
 * session, and some accounts need more than the new password to open the next one. The login screen goes on
 * from there.
 */
export const pendingLogin = createHandoff<NextLoginStep>()
