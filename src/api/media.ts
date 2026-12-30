import { useMutation, useQueries, type UseQueryResult } from '@tanstack/react-query'
import { logger } from '../lib/logger'
import { useSession } from './session'
import { useObjectUrls } from '../lib/useObjectUrl'
import { API_BASE_URL } from './apiConfig'
import { api } from './client'
import { multipartFileRequest } from './multipartFile'
import { unwrap } from './unwrap'

export type MediaVariant = 'full' | 'thumbnail'

/**
 * Where a picture is served from: public and immutable, so it goes straight into an `<img src>`. The pictures of a
 * recipe an administrator hid are the exception: see `useHiddenPictures`.
 */
export function mediaUrl(id: string, variant: MediaVariant = 'full'): string {
  const url = `${API_BASE_URL}/media/${encodeURIComponent(id)}`
  return variant === 'full' ? url : `${url}?variant=${variant}`
}

export const hiddenPictureKeys = {
  all: ['hidden-pictures'] as const,
  one: (id: string, variant: MediaVariant) => ['hidden-pictures', id, variant] as const,
}

export interface PictureRef {
  id: string
  variant: MediaVariant
}

/** Where to show a picture from; `undefined` when it cannot be (not read yet, or refused). */
export type PictureUrlOf = (id: string, variant?: MediaVariant) => string | undefined

/** Kept identical from one render to the next while the pictures do not change (structural sharing). */
function combinePictures(results: UseQueryResult<Blob>[]) {
  return {
    blobs: results.map(({ data }) => data),
    waiting: results.some(({ isLoading }) => isLoading),
  }
}

/**
 * The pictures of a hidden recipe, for its author and the administrators: they are read with the token, which an
 * `<img src>` cannot send. Private: `privateData.ts` drops them with the session.
 */
export function useHiddenPictures(pictures: readonly PictureRef[]): {
  pending: boolean
  urlOf: PictureUrlOf
} {
  const isMember = useSession().status === 'member'
  const { blobs, waiting } = useQueries({
    queries: pictures.map(({ id, variant }) => ({
      // Once the session is over they are gone, and asking again could only fail.
      enabled: isMember,
      queryKey: hiddenPictureKeys.one(id, variant),
      // The content never changes behind an id.
      staleTime: Infinity,
      queryFn: ({ signal }: { signal: AbortSignal }): Promise<Blob> =>
        unwrap(
          api.GET('/media/{id}', {
            params: { path: { id }, query: { variant } },
            parseAs: 'blob',
            signal,
          }),
        ),
    })),
    combine: combinePictures,
  })
  const urls = useObjectUrls(blobs)

  return {
    pending:
      waiting || blobs.some((blob, index) => blob !== undefined && urls[index] === undefined),
    urlOf: (id, variant = 'full') =>
      urls[pictures.findIndex((picture) => picture.id === id && picture.variant === variant)],
  }
}

/** Sends one picture. The signal ends the request when the person gives the picture up. */
export function uploadMedia(file: File, signal?: AbortSignal) {
  logger.info('Uploading a picture', { sizeBytes: file.size })
  return unwrap(
    api.POST('/media', {
      ...(signal === undefined ? {} : { signal }),
      ...multipartFileRequest(file),
    }),
  )
}

/**
 * Uploads one JPEG or PNG (8 MB at most) and answers the stored media, whose id the recipe then
 * references. Fails with `payload-too-large` (413), `rate-limited` (429) or `unavailable` (503).
 */
export function useUploadMedia() {
  return useMutation({ mutationFn: (file: File) => uploadMedia(file) })
}
