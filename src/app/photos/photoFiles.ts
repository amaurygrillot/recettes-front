import type { ApiFailure } from '../../api/failure'
import { failureMessage } from '../failureMessage'
import { strings } from './strings'

/** What the API takes for a picture, a recipe's or a list's: a JPEG or a PNG. */
const ACCEPTED_TYPES: readonly string[] = ['image/jpeg', 'image/png']
/** A file this big or bigger is not sent: with its framing the request would pass the server's 8 MiB. */
export const PHOTO_SIZE_LIMIT = 8_387_584

/** The `accept` of the file inputs: the phone's gallery shows nothing else. */
export const ACCEPT = ACCEPTED_TYPES.join(',')

/** Why a picture was not stored: what is said, and whether sending it again can help. */
export type UploadProblem =
  | { kind: 'format' }
  | { kind: 'size' }
  /** The server cannot read it, or it is too big in pixels. */
  | { kind: 'unreadable' }
  | { kind: 'rate-limited'; retryAfterSeconds: number | undefined }
  | { kind: 'busy' }
  | { kind: 'network' }
  | { kind: 'other'; message: string }

/** What is wrong with the file before any request: the wrong format, too heavy. */
export function problemWithFile(file: File): UploadProblem | undefined {
  if (!ACCEPTED_TYPES.includes(file.type)) return { kind: 'format' }
  if (file.size >= PHOTO_SIZE_LIMIT) return { kind: 'size' }
  return undefined
}

/** What the back end's answer means for the picture: one message per cause, as the board says. */
export function problemFromFailure(failure: ApiFailure): UploadProblem {
  switch (failure.kind) {
    case 'payload-too-large':
      return { kind: 'size' }
    case 'invalid-request':
      return { kind: 'unreadable' }
    case 'rate-limited':
      return { kind: 'rate-limited', retryAfterSeconds: failure.retryAfterSeconds }
    case 'unavailable':
      return { kind: 'busy' }
    case 'network':
      return { kind: 'network' }
    default:
      return { kind: 'other', message: failureMessage(failure) }
  }
}

/** Sending the same file again cannot work when the file itself is refused. */
export function canRetry(problem: UploadProblem): boolean {
  return problem.kind !== 'format' && problem.kind !== 'size' && problem.kind !== 'unreadable'
}

const { problems } = strings

export function problemText(problem: UploadProblem): string {
  switch (problem.kind) {
    case 'rate-limited':
      return problems.rateLimited(problem.retryAfterSeconds)
    case 'other':
      return problem.message
    default:
      return problems[problem.kind]
  }
}
