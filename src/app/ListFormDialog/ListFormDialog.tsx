import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
} from 'react'
import type { RecipeList } from '../../api/lists'
import { useSession } from '../../api/session'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { ListFormActions, ListFormFields } from '../../components/ListForm/ListForm'
import { Spinner } from '../../components/Spinner/Spinner'
import { TABLET_QUERY } from '../../lib/breakpoints'
import { logger } from '../../lib/logger'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { useMember } from '../useMember'
import { useSessionNotice } from '../useSessionNotice'
import { saveFormResume } from './formResume'
import { strings } from './strings'
import { useListForm } from './useListForm'

// The picker (and Frimousse with it) is only fetched when someone chooses an emoji.
const EmojiPicker = lazy(async () => {
  const { EmojiPicker: Picker } = await import('../../components/EmojiPicker/EmojiPicker')
  return { default: Picker }
})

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

function PickerLoading() {
  return (
    <div className="flex justify-center py-10 text-ink-800">
      <Spinner />
    </div>
  )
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
  const wide = useMediaQuery(TABLET_QUERY)
  const formId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const emojiButtonRef = useRef<HTMLButtonElement>(null)
  const refocusEmoji = useRef(false)
  const [view, setView] = useState<'form' | 'emoji'>('form')
  const [panelOpen, setPanelOpen] = useState(false)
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

  // After a choice the focus goes back to the button that opened the picker.
  useEffect(() => {
    if (view === 'form' && !panelOpen && refocusEmoji.current) {
      refocusEmoji.current = false
      emojiButtonRef.current?.focus()
    }
  }, [view, panelOpen])

  // The panel floats inside the part of the sheet that scrolls: it is brought into view as it opens.
  const revealPanel = useCallback((panel: HTMLDivElement | null) => {
    panel?.scrollIntoView({ block: 'nearest' })
  }, [])

  const choose = (chosen: string) => {
    form.setEmoji(chosen)
    refocusEmoji.current = true
    setView('form')
    setPanelOpen(false)
  }
  const openPicker = () => {
    if (wide) setPanelOpen((open) => !open)
    else setView('emoji')
  }

  const picking = view === 'emoji' && !wide
  return (
    <BottomSheet
      open
      look="form"
      onOpenChange={(open) => {
        // A request on its way cannot be abandoned: a double press must not create two lists.
        if (!open && !form.busy) onClose()
      }}
      title={picking ? strings.picker.title : strings.titles[form.mode]}
      back={
        picking
          ? {
              label: strings.picker.back,
              onBack: () => {
                refocusEmoji.current = true
                setView('form')
              },
            }
          : undefined
      }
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
      {picking ? (
        <div className="flex h-full min-h-80 flex-col pt-1">
          <Suspense fallback={<PickerLoading />}>
            <EmojiPicker selected={emoji} onSelect={choose} />
          </Suspense>
        </div>
      ) : (
        <ListFormFields
          formId={formId}
          name={name}
          onNameChange={form.changeName}
          nameError={form.nameError}
          emoji={emoji}
          onChooseEmoji={openPicker}
          emojiPanelOpen={wide ? panelOpen : undefined}
          busy={form.busy}
          banner={form.banner}
          onSubmit={form.submit}
          nameRef={nameRef}
          emojiButtonRef={emojiButtonRef}
        >
          {wide && panelOpen && (
            // It floats over what follows the button, as a panel of its own.
            <div
              ref={revealPanel}
              className="absolute inset-x-0 top-full z-10 mt-2 flex h-emoji-panel flex-col overflow-hidden rounded-soft border-2 border-ink-900 bg-paper-50 px-3 pt-3.5 pb-2.5 shadow-menu"
            >
              <Suspense fallback={<PickerLoading />}>
                <EmojiPicker selected={emoji} onSelect={choose} />
              </Suspense>
            </div>
          )}
        </ListFormFields>
      )}
    </BottomSheet>
  )
}
