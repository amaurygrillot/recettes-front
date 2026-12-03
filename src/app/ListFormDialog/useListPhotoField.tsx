import { useEffect, useEffectEvent, type ReactNode } from 'react'
import {
  ListPhotoField,
  type PhotoFieldProblem,
} from '../../components/ListPhotoField/ListPhotoField'
import { usePhotoPicker } from '../../components/PhotoPicker/usePhotoPicker'
import { useCountdown } from '../../lib/useCountdown'
import { ACCEPT, canRetry, problemText, type UploadProblem } from '../photos/photoFiles'
import { strings as photoStrings } from '../photos/strings'
import { strings } from './strings'
import type { ListPhoto } from './useListPhoto'

export interface ListPhotoFieldOptions {
  photo: ListPhoto
  emoji: string
  /** The list exists: its photo is saved as soon as chosen. */
  existing: boolean
  /** A photo chosen before a lost session was not kept. */
  lost: boolean
  /** The list is gone: nothing can be done to its photo any more. */
  gone: boolean
  onCancelSend: () => void
}

/** How long the server asks to wait before the same photo can be sent again. */
function useRetryWait(problem: UploadProblem | undefined) {
  const seconds = problem?.kind === 'rate-limited' ? (problem.retryAfterSeconds ?? 0) : 0
  const { remaining, start } = useCountdown(seconds)
  const restart = useEffectEvent(start)
  // Once per refusal.
  useEffect(() => {
    restart()
  }, [problem])
  return remaining
}

/**
 * The photo field of the list form, with the file choosers behind it: `inputs` has to stay on the page,
 * outside what the sheet can replace.
 */
export function useListPhotoField({
  photo,
  emoji,
  existing,
  lost,
  gone,
  onCancelSend,
}: ListPhotoFieldOptions): { field: ReactNode; inputs: ReactNode } {
  const { pick, inputs } = usePhotoPicker(photo.choose, {
    accept: ACCEPT,
    multiple: false,
    labels: { camera: photoStrings.cameraInput, gallery: photoStrings.galleryInput },
  })
  const remaining = useRetryWait(photo.problem)

  function fieldProblem(): PhotoFieldProblem | undefined {
    if (typeof photo.removal === 'object') {
      return {
        text: problemText(photo.removal.failed),
        retry: { label: photoStrings.retry, waiting: false, onRetry: photo.retry },
      }
    }
    const { problem } = photo
    if (problem === undefined) return undefined
    return {
      text: problemText(problem),
      retry: canRetry(problem)
        ? {
            label: remaining > 0 ? photoStrings.retryIn(remaining) : photoStrings.retry,
            waiting: remaining > 0,
            onRetry: photo.retry,
          }
        : undefined,
      chooseAnother: { label: photoStrings.chooseAnother, onChoose: pick.chooseFromGallery },
    }
  }

  return {
    inputs,
    field: (
      <ListPhotoField
        preview={photo.preview}
        emoji={emoji}
        sending={photo.sending}
        problem={gone ? undefined : fieldProblem()}
        saved={photo.saved}
        lost={lost}
        disabled={gone}
        hint={existing ? strings.photo.hintEdit : strings.photo.hintCreate}
        pick={pick}
        onRemove={photo.askRemoval}
        onCancelSend={onCancelSend}
      />
    ),
  }
}
