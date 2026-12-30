/**
 * A login whose password is already accepted, started outside the login screen (a password change ends the
 * session, and a protected account needs a code to open the next one). The login screen picks it up at its
 * second step. Its token is a secret: it stays in this module's memory, never in the history or the storage.
 */
let pending: string | undefined

export function leaveCodeLogin(twoFactorToken: string): void {
  pending = twoFactorToken
}

export function pendingCodeLogin(): string | undefined {
  return pending
}

export function forgetCodeLogin(): void {
  pending = undefined
}
