/** What a failed API call means, as a small union the screens can switch on (`failure.kind`). */

/** What the back's `application/problem+json` body adds to the status. */
interface ProblemInfo {
  readonly status: number
  /** The back's own explanation, for a `400` the field that was wrong. English: for logs and fine print, not for the title. */
  readonly detail: string | undefined
}

/**
 * Why a `409` was answered, for the conflicts the back types by their problem `type` (the recipe
 * lists, the last administrator who cannot delete their account). Screens branch on this and never
 * read `detail`, which is an English sentence for the logs.
 */
export type ConflictReason =
  'recipe-list-name-taken' | 'too-many-recipe-lists' | 'recipe-list-full' | 'last-administrator'

const CONFLICT_REASONS: Readonly<Record<string, ConflictReason>> = {
  'urn:recettes:problem:recipe-list-name-taken': 'recipe-list-name-taken',
  'urn:recettes:problem:too-many-recipe-lists': 'too-many-recipe-lists',
  'urn:recettes:problem:recipe-list-full': 'recipe-list-full',
  'urn:recettes:problem:last-administrator': 'last-administrator',
}

/**
 * Why a `403` was answered, when the back types it: an account that still waits for an
 * administrator's approval (only told to whoever typed its right password).
 */
export type ForbiddenReason = 'account-pending-approval'

const FORBIDDEN_REASONS: Readonly<Record<string, ForbiddenReason>> = {
  'urn:recettes:problem:account-pending-approval': 'account-pending-approval',
}

/**
 * Why a `400` was answered, when the back types it: a new password on its list of the most used
 * ones (registration, account change, reset).
 */
export type InvalidReason = 'common-password'

const INVALID_REASONS: Readonly<Record<string, InvalidReason>> = {
  'urn:recettes:problem:common-password': 'common-password',
}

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
  /** 401: no token, a broken or expired token, or (on login) wrong credentials. */
  | (ProblemInfo & { readonly kind: 'unauthorized' })
  /** 403: authenticated but not allowed (also a wrong current password on account updates, an account waiting for approval on login: `reason`). */
  | (ProblemInfo & { readonly kind: 'forbidden'; readonly reason: ForbiddenReason | undefined })
  /** 404: the resource in the path does not exist. */
  | (ProblemInfo & { readonly kind: 'not-found' })
  /** 409: duplicate username, e-mail or name; a row still in use; a limit of the recipe lists, the last administrator (`reason`). */
  | (ProblemInfo & { readonly kind: 'conflict'; readonly reason: ConflictReason | undefined })
  /** 413: the upload is over the size limit. */
  | (ProblemInfo & { readonly kind: 'payload-too-large' })
  /** 429: too many uploads from this caller. */
  | (ProblemInfo & RetryHint & { readonly kind: 'rate-limited' })
  /** 503: the server is momentarily at capacity. */
  | (ProblemInfo & RetryHint & { readonly kind: 'unavailable' })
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
    failure.kind === 'unavailable' ||
    failure.kind === 'server-error' ||
    failure.kind === 'rate-limited'
  )
}

function readDetail(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null || !('detail' in body)) return undefined
  return typeof body.detail === 'string' && body.detail !== '' ? body.detail : undefined
}

/** The reason a typed problem gives, among those a status knows; `undefined` for any other `type`. */
function readReason<Reason>(
  body: unknown,
  reasons: Readonly<Record<string, Reason>>,
): Reason | undefined {
  if (typeof body !== 'object' || body === null || !('type' in body)) return undefined
  return typeof body.type === 'string' ? reasons[body.type] : undefined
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
      return { kind: 'unauthorized', ...info }
    case 403:
      return { kind: 'forbidden', ...info, reason: readReason(body, FORBIDDEN_REASONS) }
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
      return { kind: 'unavailable', ...info, retryAfterSeconds: readRetryAfter(response) }
    default:
      return response.status >= 500
        ? { kind: 'server-error', ...info }
        : { kind: 'unexpected', ...info }
  }
}
