import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { requestFailureOf } from '../../api/failure'
import { useSetListCover, type RecipeList } from '../../api/lists'
import {
  failedPhotoFrom,
  failedPhotoOf,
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
 * photo » opens the edit form. The notice, and the file with it, go with the page.
 */
export function useFailedPhotoNotice(list: RecipeList, chooseAnother: () => void) {
  const failed = failedPhotoFrom(useLocation().state)
  const toasts = useToasts()
  const setCover = useSetListCover()
  const dismiss = useRef<() => void>(() => undefined)
  const shown = useRef(false)
  const gone = useRef(false)

  function show(photo: FailedPhoto) {
    if (gone.current) return
    dismiss.current = toasts.failure({
      message: formStrings.photo.notSent,
      retry: photo.retry ? () => void send(photo.file) : chooseAnother,
      retryLabel: photo.retry ? undefined : photoStrings.chooseAnother,
      wait:
        photo.waitSeconds === undefined
          ? undefined
          : { seconds: photo.waitSeconds, label: photoStrings.retryIn },
    })
  }

  async function send(file: File) {
    logger.info('Sending again the photo of a list just made')
    try {
      await setCover.mutateAsync({ listId: list.id, file })
      if (!gone.current) toasts.success(formStrings.photo.saved)
    } catch (error) {
      const failure = requestFailureOf(error)
      // The session dialog takes over; the file is not kept.
      if (failure.kind !== 'unauthorized') show(failedPhotoOf(file, problemFromFailure(failure)))
    }
  }

  useEffect(() => {
    gone.current = false
    if (failed !== undefined && !shown.current) {
      shown.current = true
      show(failed)
    }
    // Told once, for the entry of the history that carries it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(
    () => () => {
      gone.current = true
      dismiss.current()
    },
    [],
  )
}
