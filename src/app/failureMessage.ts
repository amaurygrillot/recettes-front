import type { ApiFailure, ConflictReason, ForbiddenReason } from '../api/failure'
import { strings } from './strings'

const { failures, feedFailures } = strings

function forbiddenMessage(reason: ForbiddenReason | undefined): string {
  if (reason === 'two-factor-setup-required') return failures.twoFactorSetupRequired
  if (reason === 'admin-session-closed') return failures.adminClosed
  if (reason === 'two-factor-code-invalid') return failures.codeRefused
  if (reason === 'two-factor-code-required') return failures.codeRequired
  return failures.forbidden
}

function conflictMessage(reason: ConflictReason | undefined): string {
  if (reason === 'two-factor-not-active') return failures.twoFactorNotActive
  if (reason === 'two-factor-mandatory') return failures.twoFactorMandatory
  return failures.conflict
}

/**
 * The sentence for a failed call, one per cause. A screen that knows better (a `401` on the login
 * form means wrong credentials) answers that case itself and leaves the others to this.
 */
export function failureMessage(failure: ApiFailure): string {
  switch (failure.kind) {
    case 'network':
      return failures.network
    case 'invalid-request':
      return failures.invalidRequest
    case 'unauthorized':
      return failures.unauthorized
    case 'forbidden':
      return forbiddenMessage(failure.reason)
    case 'not-found':
      return failures.notFound
    case 'conflict':
      return conflictMessage(failure.reason)
    case 'payload-too-large':
      return failures.payloadTooLarge
    case 'rate-limited':
      return failures.rateLimited(failure.retryAfterSeconds)
    case 'unavailable':
      return failure.reason === 'two-factor-unavailable'
        ? failures.twoFactorUnavailable
        : failures.unavailable(failure.retryAfterSeconds)
    case 'server-error':
      return failures.serverError
    // An abort is the caller's own doing and is never shown; the sentence only keeps the switch whole.
    case 'unexpected':
    case 'aborted':
      return failures.unexpected
  }
}

/** The block that replaces a list of recipes which failed to load: what happened, and why. */
export function feedFailureText(failure: ApiFailure): { title: string; description: string } {
  if (failure.kind === 'network') return feedFailures.network
  return { title: feedFailures.otherTitle, description: failureMessage(failure) }
}

/** The banner under a list when only its next page failed to load. */
export function nextPageFailureText(failure: ApiFailure): string {
  return failure.kind === 'network' ? feedFailures.nextPage : failureMessage(failure)
}
