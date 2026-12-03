import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef } from 'react'
import { requestFailureOf } from '../../api/failure'
import { invalidateLists, readListNow, useSetListCover, type RecipeList } from '../../api/lists'
import {
  failedPhotoOf,
  takeFailedPhoto,
  type FailedPhoto,
} from '../../app/ListFormDialog/failedPhoto'
import { strings as formStrings } from '../../app/ListFormDialog/strings'
import { problemFromFailure } from '../../app/photos/photoFiles'
import { strings as photoStrings } from '../../app/photos/strings'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'

/**
 * « Ta liste est créée, mais sa photo n’a pas pu être envoyée. » on the page of the list just made (L21):
 * « Réessayer » sends the same file (after the server's delay when it asks for one), « Choisir une autre
 * photo » opens the edit form. The notice, the file and a send of it go with the page, and the notice
 * goes once the list has a photo.
 */
export function useFailedPhotoNotice(list: RecipeList, chooseAnother: () => void) {
  const toasts = useToasts()
  const queryClient = useQueryClient()
  const setCover = useSetListCover()
  const photo = useRef<FailedPhoto | undefined>(undefined)
  const dismiss = useRef<() => void>(() => undefined)
  const sending = useRef<AbortController | undefined>(undefined)

  function show(failed: FailedPhoto) {
    dismiss.current = toasts.failure({
      message: formStrings.photo.notSent,
      retry: failed.retry ? () => void send(failed.file) : chooseAnother,
      retryLabel: failed.retry ? undefined : photoStrings.chooseAnother,
      wait:
        failed.waitSeconds === undefined
          ? undefined
          : { seconds: failed.waitSeconds, label: photoStrings.retryIn },
    })
  }

  async function send(file: File) {
    logger.info('Sending again the photo of a list just made')
    const controller = new AbortController()
    sending.current = controller
    // Asked again after each wait: the page may be left meanwhile.
    const givenUp = () => controller.signal.aborted
    try {
      await setCover.mutateAsync({ listId: list.id, file, signal: controller.signal })
      if (!givenUp()) toasts.success(formStrings.photo.saved)
    } catch (error) {
      const failure = requestFailureOf(error)
      // Given up with the page; a lost session is the dialog's.
      if (givenUp() || failure.kind === 'unauthorized') return
      // Gone: the page reads the list again and says it.
      if (failure.kind === 'not-found') {
        invalidateLists(queryClient)
        return
      }
      const stored = await arrived(failure.kind)
      if (givenUp()) return
      if (stored) toasts.success(formStrings.photo.saved)
      else show(failedPhotoOf(file, problemFromFailure(failure)))
    }
  }

  /** A lost answer is not a lost photo: the list is read before saying it was not sent. */
  async function arrived(kind: string): Promise<boolean> {
    if (kind !== 'network' && kind !== 'server-error') return false
    const read = await readListNow(queryClient, list.id)
    return read !== undefined && read.coverVersion !== list.coverVersion
  }

  const announce = useEffectEvent(() => {
    photo.current ??= takeFailedPhoto(list.id)
    if (photo.current !== undefined) show(photo.current)
  })
  // Once for the page: strict mode runs it twice, and the file taken stays in the ref between the two.
  useEffect(() => {
    announce()
    return () => {
      dismiss.current()
      sending.current?.abort()
    }
  }, [])

  // A photo given another way: « Réessayer » would put the old one over it.
  useEffect(() => {
    if (list.coverVersion) dismiss.current()
  }, [list.coverVersion])
}
