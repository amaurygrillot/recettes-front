import { useEffect, useRef } from 'react'
import { requestFailureOf } from '../../api/failure'
import { useSetListCover, type RecipeList } from '../../api/lists'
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
 * photo » opens the edit form. The notice, the file and a send of it go with the page.
 */
export function useFailedPhotoNotice(list: RecipeList, chooseAnother: () => void) {
  const toasts = useToasts()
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
    try {
      await setCover.mutateAsync({ listId: list.id, file, signal: controller.signal })
      if (!controller.signal.aborted) toasts.success(formStrings.photo.saved)
    } catch (error) {
      const { kind } = requestFailureOf(error)
      // Given up with the page; a lost session is the dialog's; a gone list is the page's to say.
      if (controller.signal.aborted || kind === 'unauthorized' || kind === 'not-found') return
      show(failedPhotoOf(file, problemFromFailure(requestFailureOf(error))))
    }
  }

  useEffect(() => {
    photo.current ??= takeFailedPhoto(list.id)
    if (photo.current !== undefined) show(photo.current)
    return () => {
      dismiss.current()
      sending.current?.abort()
    }
    // Once for the page: strict mode runs it twice, and the file taken stays in the ref between the two.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
