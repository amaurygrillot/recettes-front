import { useRef, useState, type ComponentProps, type MouseEvent } from 'react'
import { readTypedQuantity, type TypedFormat } from '../../../../lib/readTypedQuantity'

export interface TypedQuantityOptions {
  /** What the field shows while nothing else is being typed in it. */
  shown: string
  range: { min: number; max: number }
  format: TypedFormat
  /** Called as soon as what is typed is a number within the bounds: there is no « OK ». */
  onValid: (value: number) => void
}

/**
 * For a button under the field: pressing it must not take the focus first. The field would then
 * complain about a number left too small, and its message would push the button out from under the
 * finger before the press is over.
 */
export function keepFocusInField(event: MouseEvent) {
  event.preventDefault()
}

/**
 * A number typed in the setting card. What is typed stays in the field while the amounts keep the
 * last valid value; a number out of bounds is refused at once when it is too big, and once the
 * field is left when it is too small (it may only be unfinished).
 */
export function useTypedQuantity({ shown, range, format, onValid }: TypedQuantityOptions) {
  const field = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<{ text: string; left: boolean }>()
  const kind = draft && readTypedQuantity(draft.text, range, format).kind
  const refused = kind === 'refused' || (kind === 'below' && draft?.left === true)

  const inputProps: ComponentProps<'input'> = {
    ref: field,
    type: 'text',
    inputMode: format === 'whole' ? 'numeric' : 'decimal',
    enterKeyHint: 'done',
    autoComplete: 'off',
    value: draft?.text ?? shown,
    'aria-invalid': refused || undefined,
    onChange: (event) => {
      const text = event.target.value
      setDraft({ text, left: false })
      const reading = readTypedQuantity(text, range, format)
      if (reading.kind === 'valid') onValid(reading.value)
    },
    // The number is selected as the field is reached, so that typing replaces it; letting go of
    // the mouse would otherwise drop the selection again.
    onFocus: (event) => {
      event.currentTarget.select()
    },
    onMouseUp: (event) => {
      event.preventDefault()
    },
    onKeyDown: (event) => {
      if (event.key === 'Enter') event.currentTarget.blur()
    },
    onBlur: () => {
      if (!draft) return
      // A number out of bounds stays with its message; anything else gives way to the one in use.
      if (kind === 'refused' || kind === 'below') setDraft({ ...draft, left: true })
      else setDraft(undefined)
    },
  }

  return {
    inputProps,
    /** Something typed is in the field, in place of what it shows by itself. */
    editing: draft !== undefined,
    refused,
    /**
     * A value was chosen some other way: the field is left, which closes the keyboard and keeps
     * the next digit from being added to that value, and what was typed in it is dropped.
     */
    discard: () => {
      // In this order: leaving the field settles what was typed, which is then dropped.
      field.current?.blur()
      setDraft(undefined)
    },
  }
}
