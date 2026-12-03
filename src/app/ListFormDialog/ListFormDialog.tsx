import { useEffect, useId, useRef, type RefObject } from 'react'
import type { RecipeList } from '../../api/lists'
import { useSession } from '../../api/session'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { ListFormActions } from '../../components/ListForm/ListForm'
import { logger } from '../../lib/logger'
import { useMember } from '../useMember'
import { useSessionNotice } from '../useSessionNotice'
import { saveFormResume } from './formResume'
import { strings } from './strings'
import { useListForm } from './useListForm'
import { useListFormBody } from './useListFormBody'

/** The default emoji of a new list: 📖 « Livre ouvert », neutral and tied to recipes (L25 n° 10). */
export const DEFAULT_LIST_EMOJI = '📖'

export interface ListFormDialogProps {
  /** The list being changed; nothing for a new one. */
  edited: RecipeList | undefined
  /** What the fields start with when it is not the list itself: what a lost session kept. */
  resumed?: { name: string; emoji: string } | undefined
  /** What gets the focus back when the sheet closes: the button that opened it. */
  returnFocusTo?: HTMLElement | null | undefined
  /** What gets it when no button did: the form reopened by itself after a lost session. */
  fallbackFocusRef?: RefObject<HTMLElement | null> | undefined
  /** The sheet is closed (cross, Escape, veil, « Annuler »): nothing is saved. */
  onClose: () => void
  /** The list was created or changed. */
  onSaved: (list: RecipeList) => void
  /** The list no longer exists and the person chose « Voir mes listes ». */
  onGone: () => void
}

/**
 * « Nouvelle liste » and « Modifier la liste »: a sheet from the bottom of a phone, a 520 px box from a
 * tablet. The emoji picker replaces the content of the sheet on a phone (never two sheets on top of
 * one another) and is a panel under the emoji button from a tablet. It is mounted when it is open, so
 * it always starts from the list as it is (or as a lost session kept it). If the session ends while it
 * is open, the name and the emoji are kept for the member, and the form reopens when they are back.
 */
export function ListFormDialog({
  edited,
  resumed,
  returnFocusTo,
  fallbackFocusRef,
  onClose,
  onSaved,
  onGone,
}: ListFormDialogProps) {
  const formId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const form = useListForm({
    edited,
    initial: resumed ?? { name: edited?.name ?? '', emoji: edited?.emoji ?? DEFAULT_LIST_EMOJI },
    onSaved,
    nameRef,
  })
  const session = useSession()
  const member = useMember()
  useSessionNotice('list-form')

  // The session ended under the form: nothing typed is lost.
  const { name, emoji } = form
  useEffect(() => {
    if (session.status !== 'expired' || member === undefined) return
    logger.info('The list form is kept: the session expired')
    saveFormResume(member.userId, {
      kind: edited === undefined ? 'create' : 'edit',
      ...(edited === undefined ? {} : { listId: edited.id }),
      name,
      emoji,
    })
  }, [session.status, member, edited, name, emoji])

  const { picking, body } = useListFormBody({ form, formId, nameRef })

  return (
    <BottomSheet
      open
      look="form"
      onOpenChange={(open) => {
        // A request on its way cannot be abandoned: a double press must not create two lists.
        if (!open && !form.busy) onClose()
      }}
      title={picking?.title ?? strings.titles[form.mode]}
      back={picking?.back}
      initialFocusRef={nameRef}
      returnFocusTo={returnFocusTo}
      fallbackFocusRef={fallbackFocusRef}
      actions={
        picking ? undefined : (
          <ListFormActions
            formId={formId}
            mode={form.mode}
            busy={form.busy}
            outcome={form.outcome}
            onCancel={onClose}
            onSeeLists={onGone}
          />
        )
      }
    >
      {body}
    </BottomSheet>
  )
}
