import { canRetry, type UploadProblem } from '../photos/photoFiles'

/** A photo that did not go with the list just made, for the page of that list (L21). */
export interface FailedPhoto {
  file: File
  /** Whether sending the same file again can work. */
  retry: boolean
  /** What the server asks to wait first. */
  waitSeconds?: number | undefined
}

export function failedPhotoOf(file: File, problem: UploadProblem): FailedPhoto {
  const waitSeconds = problem.kind === 'rate-limited' ? problem.retryAfterSeconds : undefined
  return { file, retry: canRetry(problem), waitSeconds }
}

// Handed from the form to the page it opens, in memory and once: never in the history, which a browser
// keeps (and would show again on « back »), and never kept after the page is left. A list is its
// member's alone, so nobody else's page can ask for it.
let waiting: { listId: string; photo: FailedPhoto } | undefined

export function handOverFailedPhoto(listId: string, photo: FailedPhoto): void {
  waiting = { listId, photo }
}

/** What was handed over for this list, if anything; taking it forgets it. */
export function takeFailedPhoto(listId: string): FailedPhoto | undefined {
  if (waiting?.listId !== listId) return undefined
  const { photo } = waiting
  waiting = undefined
  return photo
}
