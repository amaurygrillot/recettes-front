import type { ReactNode, RefObject } from 'react'
import { PHONE_QUERY } from '../../lib/breakpoints'
import { classNames } from '../../lib/classNames'
import { useEmojiName } from '../../lib/emoji/emojibase'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { Button } from '../Button/Button'
import { Emoji } from '../Emoji/Emoji'
import { ErrorBanner } from '../ErrorBanner/ErrorBanner'
import { Icon } from '../Icon/Icon'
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
  /** After the fields: what the sheet that holds the form adds. */
  note?: ReactNode
  /** The third field, optional: the list's photo. Locked with the others while the list is sent. */
  photo?: ReactNode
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
  note,
  photo,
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
      className="flex flex-col gap-4 pt-1"
    >
      {banner !== undefined && <ErrorBanner message={banner} />}
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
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
        <div className="relative flex flex-col gap-1.5">
          <span className="text-body font-bold text-ink-900">{strings.emoji.label}</span>
          <button
            ref={emojiButtonRef}
            type="button"
            aria-label={strings.emoji.change(emojiName)}
            aria-expanded={emojiPanelOpen}
            onClick={onChooseEmoji}
            className="flex h-16 w-full disabled-look cursor-pointer items-center gap-3.5 rounded-l border-2 border-ink-900 bg-paper-50 pr-3.5 pl-2 text-left text-label text-ink-900 enabled:active:bg-butter-100"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-m border-2 border-ink-900 bg-butter-100">
              <Emoji emoji={emoji} size="name" />
            </span>
            <span className="line-clamp-2 min-w-0 flex-1">{emojiName}</span>
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center gap-1 text-body font-bold"
            >
              <span className="hidden phone:inline">{strings.emoji.changeWord}</span>
              <Icon name="chevron-right" size={24} strokeWidth={2.6} />
            </span>
          </button>
          {children}
        </div>
        {photo}
      </fieldset>
      {note}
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
  /** The main button's words, when they are not those of the form itself: « Créer et ajouter ». */
  submitText?: string | undefined
  /** The list is made and its photo is on its way: the sheet can be closed, the main button only says so. */
  sendingPhoto?: string | undefined
}

/**
 * The fixed bar of the sheet: 64 px buttons, « Annuler » then the main one, which is wider. On the narrowest
 * phones they are one above the other, the main one first; elsewhere, one that does not fit beside the other
 * (« Enregistrement… » on a phone) takes a second line. Always in the order they are seen.
 */
export function ListFormActions({
  formId,
  mode,
  busy,
  outcome,
  onCancel,
  onSeeLists,
  submitText,
  sendingPhoto,
}: ListFormActionsProps) {
  const sideBySide = useMediaQuery(PHONE_QUERY)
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
  const sending = sendingPhoto !== undefined
  // While the photo goes the two stay on one row (L20), the sending words wrapping; the narrowest phones
  // stack them as every footer there.
  const sendingRow = sending && sideBySide
  const cancel = (
    <div
      key="cancel"
      className={classNames('flex flex-col', sendingRow ? 'grow-10 basis-0' : 'phone:grow-5')}
    >
      <Button variant="secondary" fullWidth disabled={busy} onClick={onCancel}>
        {strings.actions.cancel}
      </Button>
    </div>
  )
  const idle = submitText !== undefined && !busy ? submitText : submitLabel(mode, busy)
  const main = (
    <div
      key="main"
      className={classNames('flex flex-col', sendingRow ? 'grow-14 basis-0' : 'phone:grow-7')}
    >
      <Button type="submit" form={formId} fullWidth busy={busy || sending}>
        {sending ? <span className="text-left text-notice leading-5">{sendingPhoto}</span> : idle}
      </Button>
    </div>
  )
  return (
    <div
      className={classNames(
        'flex w-full gap-2.5 phone:gap-3',
        sendingRow ? 'flex-row' : 'flex-col phone:flex-row phone:flex-wrap',
      )}
    >
      {sideBySide ? [cancel, main] : [main, cancel]}
    </div>
  )
}
