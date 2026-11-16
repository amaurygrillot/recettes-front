import type { ReactNode, RefObject } from 'react'
import { useEmojiName } from '../../lib/emoji/emojibase'
import { Button } from '../Button/Button'
import { Emoji } from '../Emoji/Emoji'
import { ErrorBanner } from '../ErrorBanner/ErrorBanner'
import { TextField } from '../TextField/TextField'
import { strings } from './strings'

/** The longest name the API takes, counted the way it counts (UTF-16 units of what is sent, trimmed). */
export const LIST_NAME_MAX = 100

export interface ListFormFieldsProps {
  /** The form's id, which the buttons of the sheet's fixed bar use to send it (`form` attribute). */
  formId: string
  name: string
  onNameChange: (name: string) => void
  /** The sentence under the name, in brick: empty, too long, refused, already taken. */
  nameError: string | undefined
  emoji: string
  /** Opens the picker (a panel under the button from a tablet, the sheet's whole content on a phone). */
  onChooseEmoji: () => void
  /** The picker is the panel under the button: said to assistive technology. */
  emojiPanelOpen?: boolean | undefined
  /** A request is on its way: everything is locked, so that a double press cannot create two lists. */
  busy: boolean
  /** The banner of what concerns the action and not a field (limit, list gone, network, refusal). */
  banner: string | undefined
  onSubmit: () => void
  nameRef: RefObject<HTMLInputElement | null>
  emojiButtonRef: RefObject<HTMLButtonElement | null>
  /** Under the emoji button: the picker's panel, from a tablet. */
  children?: ReactNode
}

/** The name and the emoji of a list. The photo's field comes with the photo (part 5 of the lists). */
export function ListFormFields({
  formId,
  name,
  onNameChange,
  nameError,
  emoji,
  onChooseEmoji,
  emojiPanelOpen,
  busy,
  banner,
  onSubmit,
  nameRef,
  emojiButtonRef,
  children,
}: ListFormFieldsProps) {
  const emojiName = useEmojiName(emoji)
  return (
    <form
      id={formId}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="flex flex-col gap-4.5 pt-2"
    >
      {banner !== undefined && <ErrorBanner message={banner} />}
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4.5">
        <TextField
          ref={nameRef}
          label={strings.name.label}
          placeholder={strings.name.placeholder}
          value={name}
          error={nameError}
          counter={{ typed: name.trim().length, max: LIST_NAME_MAX }}
          autoComplete="off"
          onChange={(event) => {
            onNameChange(event.target.value)
          }}
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-label font-bold text-ink-900">{strings.emoji.label}</span>
          <button
            ref={emojiButtonRef}
            type="button"
            aria-label={strings.emoji.change(emojiName)}
            aria-expanded={emojiPanelOpen}
            onClick={onChooseEmoji}
            className="flex h-14 w-full disabled-look cursor-pointer items-center gap-3 rounded-m border-2 border-ink-500 bg-paper-50 px-3 text-left text-label text-ink-900 enabled:active:bg-butter-100"
          >
            <Emoji emoji={emoji} size="name" />
            <span className="min-w-0 flex-1 truncate">{emojiName}</span>
            <span aria-hidden="true" className="font-bold underline">
              {strings.emoji.changeWord}
            </span>
          </button>
          {children}
        </div>
      </fieldset>
    </form>
  )
}

function submitLabel(mode: 'create' | 'edit', busy: boolean): string {
  const { actions } = strings
  if (mode === 'create') return busy ? actions.creating : actions.create
  return busy ? actions.saving : actions.save
}

export interface ListFormActionsProps {
  formId: string
  mode: 'create' | 'edit'
  busy: boolean
  /**
   * What the bar offers: the usual « Annuler » and the main button; or, when sending can no longer help,
   * only the one way out (« Fermer » when 50 lists are reached, « Voir mes listes » when the list is gone).
   */
  outcome: 'ask' | 'limit' | 'gone'
  onCancel: () => void
  onSeeLists: () => void
}

/** The fixed bar of the sheet: 64 px buttons, « Annuler » then the main one. */
export function ListFormActions({
  formId,
  mode,
  busy,
  outcome,
  onCancel,
  onSeeLists,
}: ListFormActionsProps) {
  if (outcome === 'limit') {
    return (
      <Button variant="secondary" fullWidth onClick={onCancel}>
        {strings.actions.close}
      </Button>
    )
  }
  if (outcome === 'gone') {
    return (
      <Button fullWidth onClick={onSeeLists}>
        {strings.actions.seeLists}
      </Button>
    )
  }
  return (
    <>
      <Button variant="secondary" fullWidth disabled={busy} onClick={onCancel}>
        {strings.actions.cancel}
      </Button>
      <Button type="submit" form={formId} fullWidth busy={busy}>
        {submitLabel(mode, busy)}
      </Button>
    </>
  )
}
