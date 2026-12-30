/** What a failed API call means, as a small union the screens can switch on (`failure.kind`). */

/** What the back's `application/problem+json` body adds to the status. */
interface ProblemInfo {
  readonly status: number
  /** The back's own explanation, for a `400` the field that was wrong. English: for logs and fine print, not for the title. */
  readonly detail: string | undefined
}

const PROBLEM_TYPE_PREFIX = 'urn:recettes:problem:'

/**
 * Why a `400` was answered, when the back types it: a new password on its list of the most used
 * ones (registration, account change, reset).
 */
const INVALID_REASONS = ['common-password'] as const
export type InvalidReason = (typeof INVALID_REASONS)[number]

/** Why the second step of a login was refused: the code, or the password typed too long ago. */
const UNAUTHORIZED_REASONS = ['two-factor-code-invalid', 'two-factor-login-expired'] as const
export type UnauthorizedReason = (typeof UNAUTHORIZED_REASONS)[number]

/**
 * Why a `403` was answered, when the back types it. An untyped one is a plain refusal: not the
 * author, not an administrator, a wrong current password.
 */
const FORBIDDEN_REASONS = [
  // At the login, only told to whoever typed the right password.
  'account-pending-approval',
  'two-factor-required',
  // Also on a dangerous action, for an administrator who has no second factor yet.
  'two-factor-setup-required',
  // Once logged in.
  'two-factor-code-required',
  'two-factor-code-invalid',
  'admin-session-closed',
] as const
export type ForbiddenReason = (typeof FORBIDDEN_REASONS)[number]

/**
 * Why a `409` was answered, for the conflicts the back types by their problem `type`. Screens
 * branch on this and never read `detail`, which is an English sentence for the logs.
 */
const CONFLICT_REASONS = [
  'recipe-list-name-taken',
  'too-many-recipe-lists',
  'recipe-list-full',
  'last-administrator',
  // The member's own second factor.
  'two-factor-setup-expired',
  'two-factor-not-active',
  'two-factor-mandatory',
  // What an administrator does to an account.
  'already-approved',
  'already-admin',
  'account-not-active',
  'own-account',
  'own-admin-rights',
  'protected-account',
] as const
export type ConflictReason = (typeof CONFLICT_REASONS)[number]

/** Why a `503` was answered, when waiting changes nothing: the server has no key for the second factor. */
const UNAVAILABLE_REASONS = ['two-factor-unavailable'] as const
export type UnavailableReason = (typeof UNAVAILABLE_REASONS)[number]

/** Seconds to wait before asking again; absent when the back did not say. */
interface RetryHint {
  readonly retryAfterSeconds: number | undefined
}

export type ApiFailure =
  /** No answer at all: offline, server down, a request the browser blocked (CORS), or a `408` (the server gave up waiting for a client gone quiet). */
  | { readonly kind: 'network' }
  /** The caller cancelled the request (an upload given up): not a failure, so nothing is said about it. */
  | { readonly kind: 'aborted' }
  /** 400: the input is wrong; `detail` names the field, `reason` says when the password is a common one. */
  | (ProblemInfo & { readonly kind: 'invalid-request'; readonly reason: InvalidReason | undefined })
  /** 401: no token, a broken or expired token, or (on login) wrong credentials or a wrong code (`reason`). */
  | (ProblemInfo & {
      readonly kind: 'unauthorized'
      readonly reason: UnauthorizedReason | undefined
    })
  /** 403: authenticated but not allowed (also a wrong current password on account updates), or something is still missing (an approval, a code: `reason`). */
  | (ProblemInfo & {
      readonly kind: 'forbidden'
      readonly reason: ForbiddenReason | undefined
      /** With `two-factor-required` and `two-factor-setup-required`: what the next step of the login needs. A secret, never logged. */
      readonly twoFactorToken?: string | undefined
    })
  /** 404: the resource in the path does not exist. */
  | (ProblemInfo & { readonly kind: 'not-found' })
  /** 409: duplicate username, e-mail or name; a row still in use; a limit of the recipe lists, an account that cannot be changed that way (`reason`). */
  | (ProblemInfo & { readonly kind: 'conflict'; readonly reason: ConflictReason | undefined })
  /** 413: the upload is over the size limit. */
  | (ProblemInfo & { readonly kind: 'payload-too-large' })
  /** 429: too many uploads from this caller. */
  | (ProblemInfo & RetryHint & { readonly kind: 'rate-limited' })
  /** 503: the server is momentarily at capacity, or lacks what this needs (`reason`). */
  | (ProblemInfo &
      RetryHint & {
        readonly kind: 'unavailable'
        readonly reason: UnavailableReason | undefined
      })
  /** Any other 5xx. */
  | (ProblemInfo & { readonly kind: 'server-error' })
  /** Anything the contract does not describe: 406, 415, a redirect, an empty success where a body was due, a bug. */
  | {
      readonly kind: 'unexpected'
      /** Absent when no HTTP answer is involved (a bug on our side). */
      readonly status: number | undefined
      readonly detail: string | undefined
    }

export type ApiFailureKind = ApiFailure['kind']

/** The error TanStack Query hands to screens: the failure travels in `failure`. */
export class ApiRequestError extends Error {
  readonly failure: ApiFailure

  constructor(failure: ApiFailure) {
    super(`API call failed: ${failure.kind}`)
    this.name = 'ApiRequestError'
    this.failure = failure
  }
}

/** The failure of a request, or the error itself when it is not one. */
export function requestFailureOf(error: unknown): ApiFailure {
  if (error instanceof ApiRequestError) return error.failure
  throw error
}

/** Whether asking again later can succeed, as opposed to a request that will keep being refused. */
export function isTransient(failure: ApiFailure): boolean {
  return (
    failure.kind === 'network' ||
    (failure.kind === 'unavailable' && failure.reason === undefined) ||
    failure.kind === 'server-error' ||
    failure.kind === 'rate-limited'
  )
}

function readDetail(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null || !('detail' in body)) return undefined
  return typeof body.detail === 'string' && body.detail !== '' ? body.detail : undefined
}

/** The reason a typed problem gives, among those its status knows; `undefined` for any other `type`. */
function readReason<Reason extends string>(
  body: unknown,
  reasons: readonly Reason[],
): Reason | undefined {
  if (typeof body !== 'object' || body === null || !('type' in body)) return undefined
  return reasons.find((reason) => body.type === `${PROBLEM_TYPE_PREFIX}${reason}`)
}

function readTwoFactorToken(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null || !('twoFactorToken' in body)) return undefined
  return typeof body.twoFactorToken === 'string' ? body.twoFactorToken : undefined
}

/** `Retry-After` is whole seconds on this back end; an HTTP date or garbage reads as « not said ». */
function readRetryAfter(response: Response): number | undefined {
  const raw = response.headers.get('Retry-After')
  if (raw === null || !/^\d+$/.test(raw.trim())) return undefined
  return Number(raw)
}

/**
 * The one place that turns a non-2xx answer into a failure. `body` is what openapi-fetch parsed
 * (the problem+json object, or the raw text when the body was not JSON, or nothing).
 */
export function failureFromResponse(response: Response, body: unknown): ApiFailure {
  const info: ProblemInfo = { status: response.status, detail: readDetail(body) }

  switch (response.status) {
    case 400:
      return { kind: 'invalid-request', ...info, reason: readReason(body, INVALID_REASONS) }
    case 401:
      return { kind: 'unauthorized', ...info, reason: readReason(body, UNAUTHORIZED_REASONS) }
    case 403:
      return {
        kind: 'forbidden',
        ...info,
        reason: readReason(body, FORBIDDEN_REASONS),
        twoFactorToken: readTwoFactorToken(body),
      }
    case 404:
      return { kind: 'not-found', ...info }
    case 408:
      // Tomcat's own answer to a client that stopped sending (a plain JSON body, not a problem): to
      // the person it is a connection that failed, and an upload is re-read as after any network error.
      return { kind: 'network' }
    case 409:
      return { kind: 'conflict', ...info, reason: readReason(body, CONFLICT_REASONS) }
    case 413:
      return { kind: 'payload-too-large', ...info }
    case 429:
      return { kind: 'rate-limited', ...info, retryAfterSeconds: readRetryAfter(response) }
    case 503:
      return {
        kind: 'unavailable',
        ...info,
        reason: readReason(body, UNAVAILABLE_REASONS),
        retryAfterSeconds: readRetryAfter(response),
      }
    default:
      return response.status >= 500
        ? { kind: 'server-error', ...info }
        : { kind: 'unexpected', ...info }
  }
}
