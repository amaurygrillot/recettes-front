import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import { useList, type RecipeList } from '../../api/lists'
import { useSession } from '../../api/session'
import { AlertDialog } from '../../components/AlertDialog/AlertDialog'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { Button } from '../../components/Button/Button'
import { ListFormActions } from '../../components/ListForm/ListForm'
import { logger } from '../../lib/logger'
import { problemFromFailure, type UploadProblem } from '../photos/photoFiles'
import { useMember } from '../useMember'
import { useSessionNotice } from '../useSessionNotice'
import { saveFormResume } from './formResume'
import { strings } from './strings'
import { useListForm } from './useListForm'
import { useListFormBody } from './useListFormBody'
import type { ResumedForm } from './useListFormState'
import { useListPhoto } from './useListPhoto'
import { useListPhotoField } from './useListPhotoField'

/** The default emoji of a new list: 📖 « Livre ouvert », neutral and tied to recipes (L25 n° 10). */
export const DEFAULT_LIST_EMOJI = '📖'

export interface ListFormDialogProps {
  /** The list being changed; nothing for a new one. */
  edited: RecipeList | undefined
  /** What the fields start with when it is not the list itself: what a lost session kept. */
  resumed?: ResumedForm | undefined
  /** What gets the focus back when the sheet closes: the button that opened it. */
  returnFocusTo?: HTMLElement | null | undefined
  /** What gets it when no button did: the form reopened by itself after a lost session. */
  fallbackFocusRef?: RefObject<HTMLElement | null> | undefined
  /** Asked as the sheet closes, when the focus belongs somewhere that was not there as it opened. */
  closingFocus?: (() => HTMLElement | null) | undefined
  /** The sheet is closed (cross, Escape, veil, « Annuler »): nothing more is saved. */
  onClose: () => void
  /** The list was created or changed (with its photo, when one was chosen). */
  onSaved: (list: RecipeList) => void
  /** The list no longer exists and the person chose « Voir mes listes ». */
  onGone: () => void
  /** The list was made but its photo did not go. */
  onPhotoRefused?: ((list: RecipeList, file: File, problem: UploadProblem) => void) | undefined
  /** The sheet was closed while the photo of the list just made was on its way; `read` is what it holds. */
  onCreatedWithoutPhoto?:
    ((list: RecipeList, read: Promise<RecipeList | undefined>) => void) | undefined
}

/**
 * « Nouvelle liste » and « Modifier la liste »: a sheet from the bottom of a phone, a 520 px box from a
 * tablet, with the name, the emoji and an optional photo. A new list is made first, then its photo is sent
 * (L20): while it is on its way the sheet can be closed, which gives the photo up. The photo of a list that
 * exists is saved as soon as chosen. If the session ends while the form is open, what was typed is kept for
 * the member, never the file, and the form reopens when they are back.
 */
export function ListFormDialog({
  edited,
  resumed,
  returnFocusTo,
  fallbackFocusRef,
  closingFocus,
  onClose,
  onSaved,
  onGone,
  onPhotoRefused,
  onCreatedWithoutPhoto,
}: ListFormDialogProps) {
  const formId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  /** The list this form made, once it has. */
  const [made, setMade] = useState<RecipeList | undefined>(undefined)
  const [sendingNew, setSendingNew] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const live = useList(made?.id)
  const target = edited ?? (made === undefined ? undefined : (live.data ?? made))

  const photo = useListPhoto({
    list: target,
    onNewListStored: onSaved,
    onNewListRefused: (list, failure, refused) => {
      onPhotoRefused?.(list, refused, problemFromFailure(failure))
    },
    onGone: () => {
      setSendingNew(false)
      form.markGone()
    },
  })
  const form = useListForm({
    // While the photo of the list just made is on its way, the sheet stays « Nouvelle liste ».
    edited: sendingNew ? undefined : target,
    initial: resumed ?? { name: edited?.name ?? '', emoji: edited?.emoji ?? DEFAULT_LIST_EMOJI },
    onSaved: (saved) => {
      if (target === undefined && photo.chosen !== undefined) {
        setMade(saved)
        setSendingNew(true)
        photo.sendFor(saved)
      } else onSaved(saved)
    },
    nameRef,
  })

  const session = useSession()
  const member = useMember()
  const pendingInEdit = target !== undefined && photo.sending ? 'upload' : undefined
  const chosenOnly = target === undefined && photo.chosen !== undefined ? 'lost' : undefined
  /** What a lost session would end on, about the photo. */
  const situation = sendingNew ? 'created' : (photo.refusedBySession ?? pendingInEdit ?? chosenOnly)
  useSessionNotice(situation === undefined ? 'list-form' : `list-photo-${situation}`)

  // The session ended under the form: nothing typed is lost.
  const { name, emoji } = form
  const listId = edited?.id ?? made?.id
  // A form brought back keeps its kind, so that the same screen finds it again after another lost session.
  const kind = resumed?.kind ?? (edited === undefined ? 'create' : 'edit')
  useEffect(() => {
    if (session.status !== 'expired' || member === undefined) return
    logger.info('The list form is kept: the session expired')
    saveFormResume(member.userId, {
      kind,
      ...(listId === undefined ? {} : { listId }),
      name,
      emoji,
      ...(situation === undefined ? {} : { photo: situation }),
    })
  }, [session.status, member, kind, listId, name, emoji, situation])

  function close() {
    // A request on its way cannot be abandoned: a double press must not create two lists.
    if (form.busy) return
    if (sendingNew && made !== undefined) {
      onCreatedWithoutPhoto?.(made, photo.cancel())
      return
    }
    if (photo.sending) void photo.cancel()
    onClose()
  }

  async function cancelSend() {
    const before = target?.coverVersion ?? null
    // A list just made is from here on « Modifier la liste »: the form cannot make it twice.
    setSendingNew(false)
    const read = await photo.cancel()
    const version = read?.coverVersion ?? null
    if (version !== null && version !== before) photo.arrived()
  }

  const { field, inputs } = useListPhotoField({
    photo,
    emoji,
    existing: target !== undefined && !sendingNew,
    lost: resumed?.photo === 'lost',
    gone: form.outcome === 'gone',
    onCancelSend: () => void cancelSend(),
  })
  const { picking, body } = useListFormBody({
    form,
    formId,
    nameRef,
    photo: field,
    onSubmit: () => {
      if (photo.sending || sendingNew) setBlocked(true)
      else form.submit()
    },
    banner: blocked && photo.sending ? strings.photo.stillSending : undefined,
  })
  const removing = photo.removal === 'asking' || photo.removal === 'sending'

  return (
    <BottomSheet
      open
      look="form"
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={picking?.title ?? strings.titles[form.mode]}
      back={picking?.back}
      initialFocusRef={nameRef}
      returnFocusTo={returnFocusTo}
      fallbackFocusRef={fallbackFocusRef}
      closingFocus={closingFocus}
      locked={form.busy}
      actions={
        picking ? undefined : (
          <ListFormActions
            formId={formId}
            mode={form.mode}
            busy={form.busy}
            outcome={form.outcome}
            onCancel={close}
            onSeeLists={onGone}
            sendingPhoto={sendingNew ? strings.photo.sendingButton : undefined}
          />
        )
      }
    >
      {inputs}
      {body}
      <AlertDialog
        open={removing}
        icon="trash"
        destructive
        title={strings.photo.removeTitle(target?.name ?? name)}
        description={strings.photo.removeText}
      >
        <Button variant="secondary" size="medium" fullWidth onClick={photo.keep}>
          {strings.photo.removeCancel}
        </Button>
        <Button
          variant="danger"
          size="medium"
          fullWidth
          busy={photo.removal === 'sending'}
          onClick={() => void photo.remove()}
        >
          {strings.photo.removeConfirm}
        </Button>
      </AlertDialog>
    </BottomSheet>
  )
}
