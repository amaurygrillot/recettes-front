import { z } from 'zod'
import { canRetry, type UploadProblem } from '../photos/photoFiles'

/**
 * A photo that did not go with the list just made, carried to the list's page as the state of its history
 * entry: it is kept only there, as long as the person stays (L21).
 */
const failedPhotoSchema = z.object({
  failedPhoto: z.object({
    file: z.instanceof(File),
    /** Whether sending the same file again can work. */
    retry: z.boolean(),
    /** What the server asks to wait first. */
    waitSeconds: z.number().optional(),
  }),
})

export type FailedPhoto = z.infer<typeof failedPhotoSchema>['failedPhoto']

export function failedPhotoOf(file: File, problem: UploadProblem): FailedPhoto {
  const waitSeconds = problem.kind === 'rate-limited' ? problem.retryAfterSeconds : undefined
  return { file, retry: canRetry(problem), ...(waitSeconds === undefined ? {} : { waitSeconds }) }
}

export function failedPhotoState(file: File, problem: UploadProblem) {
  return { failedPhoto: failedPhotoOf(file, problem) }
}

export function failedPhotoFrom(state: unknown): FailedPhoto | undefined {
  return failedPhotoSchema.safeParse(state).data?.failedPhoto
}
