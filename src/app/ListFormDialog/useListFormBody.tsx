import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ListFormFields } from '../../components/ListForm/ListForm'
import { TABLET_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { ListEmojiPicker } from './ListEmojiPicker'
import { strings } from './strings'
import type { useListForm } from './useListForm'

export interface ListFormBodyOptions {
  form: ReturnType<typeof useListForm>
  /** The form's id, which the buttons of the sheet's bar use to send it. */
  formId: string
  nameRef: RefObject<HTMLInputElement | null>
  /** What follows the emoji: what the sheet that holds the form has to add. */
  note?: ReactNode
  /** The photo's field, for the forms that have one. */
  photo?: ReactNode
  /** Sends the form, when something has to be checked before the form itself. */
  onSubmit?: (() => void) | undefined
  /** In place of the form's own banner. */
  banner?: string | undefined
}

/**
 * What a sheet shows of the list form, with its emoji picker: the picker replaces the content on a phone
 * (never two sheets on top of one another) and is a panel under the emoji button from a tablet. While it
 * replaces the content, the sheet takes its title and its way back from here.
 */
export function useListFormBody({
  form,
  formId,
  nameRef,
  note,
  photo,
  onSubmit,
  banner,
}: ListFormBodyOptions) {
  const wide = useMediaQuery(TABLET_QUERY)
  const emojiButtonRef = useRef<HTMLButtonElement>(null)
  const refocusEmoji = useRef(false)
  const [view, setView] = useState<'form' | 'emoji'>('form')
  const [panelOpen, setPanelOpen] = useState(false)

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
  const picker = <ListEmojiPicker selected={form.emoji} onSelect={choose} />

  if (view === 'emoji' && !wide) {
    return {
      picking: {
        title: strings.picker.title,
        back: {
          label: strings.picker.back,
          onBack: () => {
            refocusEmoji.current = true
            setView('form')
          },
        },
      },
      body: <div className="flex h-full min-h-80 flex-col pt-1">{picker}</div>,
    }
  }
  return {
    picking: undefined,
    body: (
      <ListFormFields
        formId={formId}
        name={form.name}
        onNameChange={form.changeName}
        nameError={form.nameError}
        emoji={form.emoji}
        onChooseEmoji={openPicker}
        emojiPanelOpen={wide ? panelOpen : undefined}
        busy={form.busy}
        banner={banner ?? form.banner}
        onSubmit={onSubmit ?? form.submit}
        photo={photo}
        nameRef={nameRef}
        emojiButtonRef={emojiButtonRef}
        note={note}
      >
        {wide && panelOpen && (
          // It floats over what follows the button, as a panel of its own.
          <div
            ref={revealPanel}
            className="absolute inset-x-0 top-full z-10 mt-2 flex h-emoji-panel flex-col overflow-hidden rounded-soft border-2 border-ink-900 bg-paper-50 px-3 pt-3.5 pb-2.5 shadow-menu"
          >
            {picker}
          </div>
        )}
      </ListFormFields>
    ),
  }
}
