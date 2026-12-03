import type { PhotoPick } from '../PhotoPicker/usePhotoPicker'
import { Button } from '../Button/Button'
import { Emoji } from '../Emoji/Emoji'
import { Icon } from '../Icon/Icon'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { Skeleton } from '../Skeleton/Skeleton'
import { strings } from './strings'

/** Why the photo did not go, and what can be done about it. */
export interface PhotoFieldProblem {
  text: string
  /** Sending (or removing) again; `waiting` while the server asks to wait, the label counting down. */
  retry?: { label: string; waiting: boolean; onRetry: () => void } | undefined
  /** Another file, where the same one cannot help or might not. */
  chooseAnother?: { label: string; onChoose: () => void } | undefined
}

export interface ListPhotoFieldProps {
  /** The photo chosen or kept: none, on its way to the screen, or shown. */
  preview: { status: 'none' } | { status: 'loading' } | { status: 'ready'; url: string }
  /** The list's emoji, on the preview's badge as on its tile. */
  emoji: string
  sending: boolean
  problem?: PhotoFieldProblem | undefined
  /** « Photo de la liste enregistrée. » */
  saved: boolean
  /** A photo chosen before a lost session was not kept. */
  lost: boolean
  /** Nothing can be done to the photo any more: the list is gone. */
  disabled?: boolean | undefined
  /** What happens with the photo: sent at creation, or saved as soon as chosen. */
  hint: string
  pick: PhotoPick
  onRemove: () => void
  onCancelSend: () => void
}

/** The square of the tile, with the emoji's badge, as the list will show it (L20). */
function Preview({ url, emoji }: { url: string | undefined; emoji: string }) {
  return (
    <div className="relative w-40 self-start pb-6">
      <div className="aspect-square overflow-hidden rounded-frame border-2 border-ink-900">
        {url === undefined ? (
          <Skeleton className="size-full" />
        ) : (
          <img src={url} alt={strings.preview} className="size-full object-cover" />
        )}
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-2.5 grid size-12 place-items-center rounded-full border-2 border-ink-900 bg-paper-50 shadow-stamp-xs"
      >
        <Emoji emoji={emoji} size="badge" />
      </span>
    </div>
  )
}

/**
 * The « Photo » field of a list's form, optional (L20, L21): the two ways to give one while there is none,
 * the preview with « Remplacer » and « Retirer » once there is, the bar of a send with the way to give it
 * up, and what went wrong in words. It only shows: the sending is the form's.
 */
export function ListPhotoField({
  preview,
  emoji,
  sending,
  problem,
  saved,
  lost,
  disabled = false,
  hint,
  pick,
  onRemove,
  onCancelSend,
}: ListPhotoFieldProps) {
  const present = preview.status !== 'none'
  const choosing = !present && !sending && problem === undefined
  return (
    <div role="group" aria-label={strings.label} className="flex flex-col gap-2.5">
      <p className="text-body font-bold text-ink-900">
        {strings.label} <span className="font-normal text-ink-700">{strings.optional}</span>
      </p>
      {present && (
        <Preview url={preview.status === 'ready' ? preview.url : undefined} emoji={emoji} />
      )}
      {present && problem === undefined && (
        <div className="flex flex-col gap-2.5">
          <Button
            variant="secondary"
            size="medium"
            icon="image"
            fullWidth
            disabled={sending || disabled}
            onClick={pick.chooseFromGallery}
          >
            {strings.replace}
          </Button>
          <button
            type="button"
            disabled={sending || disabled}
            onClick={onRemove}
            className="min-h-14 cursor-pointer rounded-m px-3 text-body font-bold text-brick underline decoration-2 underline-offset-4 disabled:cursor-not-allowed disabled:text-disabled-text"
          >
            {strings.remove}
          </button>
        </div>
      )}
      {choosing && (
        <div className="flex flex-col items-center gap-3 rounded-frame border-2 border-dashed border-ink-500 bg-paper-50 p-4 text-center">
          <span className="grid size-16 place-items-center rounded-full border-2 border-ink-900 bg-butter-200 text-ink-900">
            <Icon name="camera" size={32} strokeWidth={2.2} />
          </span>
          <p className="text-detail text-ink-800">{strings.accepted}</p>
          <div className="flex w-full flex-col gap-2.5 tablet:flex-row">
            {pick.takePhoto !== undefined && (
              <div className="tablet:min-w-0 tablet:flex-1">
                <Button
                  size="medium"
                  icon="camera"
                  fullWidth
                  disabled={disabled}
                  onClick={pick.takePhoto}
                >
                  {strings.takePhoto}
                </Button>
              </div>
            )}
            <div className="tablet:min-w-0 tablet:flex-1">
              <Button
                variant="secondary"
                size="medium"
                icon="image"
                fullWidth
                disabled={disabled}
                onClick={pick.chooseFromGallery}
              >
                {strings.gallery}
              </Button>
            </div>
          </div>
        </div>
      )}
      {lost && choosing && (
        <p className="rounded-m border-2 border-ink-900 bg-butter-100 px-3 py-2 text-detail font-bold">
          {strings.lost}
        </p>
      )}
      {sending && (
        <div className="flex flex-col gap-2">
          <p role="status" className="text-detail font-bold">
            {strings.sending}
          </p>
          <ProgressBar label={strings.progress} />
          <Button variant="quiet" size="medium" fullWidth onClick={onCancelSend}>
            {strings.cancelSend}
          </Button>
        </div>
      )}
      {problem !== undefined && (
        <div className="flex flex-col gap-2.5">
          <p role="alert" className="flex items-start gap-2 text-detail font-bold text-brick">
            <span className="shrink-0">
              <Icon name="alert" size={22} strokeWidth={2.4} />
            </span>
            <span className="min-w-0">{problem.text}</span>
          </p>
          {problem.retry !== undefined && (
            <Button
              variant="secondary"
              size="medium"
              icon={problem.retry.waiting ? undefined : 'refresh'}
              fullWidth
              disabled={problem.retry.waiting}
              onClick={problem.retry.onRetry}
            >
              {problem.retry.label}
            </Button>
          )}
          {problem.chooseAnother !== undefined && (
            <Button
              variant="quiet"
              size="medium"
              fullWidth
              onClick={problem.chooseAnother.onChoose}
            >
              {problem.chooseAnother.label}
            </Button>
          )}
        </div>
      )}
      {saved && !sending && problem === undefined && (
        <p role="status" className="text-detail font-bold text-herb">
          {strings.saved}
        </p>
      )}
      <p className="text-detail text-ink-700">{hint}</p>
    </div>
  )
}
