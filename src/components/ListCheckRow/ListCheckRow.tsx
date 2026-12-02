import { useId, type KeyboardEvent, type Ref } from 'react'
import { classNames } from '../../lib/classNames'
import { Emoji } from '../Emoji/Emoji'
import { Icon } from '../Icon/Icon'
import { Spinner } from '../Spinner/Spinner'
import { strings } from './strings'

export interface ListCheckRowProps {
  emoji: string
  name: string
  /** Under the name: « 12 recettes », « 200 recettes · Liste pleine ». */
  detail: string
  /** The accessible name: « Noël, 12 recettes ». */
  label: string
  checked: boolean
  /** Its change is on its way: the box shows a wheel and cannot be touched again. */
  busy: boolean
  /** A full list that does not hold the recipe: greyed, not to be ticked. */
  full: boolean
  /** Why the last change did not go through, under the row. */
  error?: string | undefined
  onToggle: () => void
  onKeyDown?: ((event: KeyboardEvent<HTMLInputElement>) => void) | undefined
  inputRef?: Ref<HTMLInputElement> | undefined
}

/** The drawn box of the row: ticked, waiting, closed or empty. */
function boxClassName(checked: boolean, busy: boolean, full: boolean): string {
  if (busy) return 'border-ink-900 bg-butter-100'
  if (full) return 'border-dashed border-disabled-border bg-disabled-bg'
  return checked ? 'border-ink-900 bg-butter-300' : 'border-ink-500 bg-paper-50'
}

/** One list in « Ajouter à une liste » (L13): its emoji, name and count, and a box, in a row that is one target. */
export function ListCheckRow({
  emoji,
  name,
  detail,
  label,
  checked,
  busy,
  full,
  error,
  onToggle,
  onKeyDown,
  inputRef,
}: ListCheckRowProps) {
  const waitId = useId()
  const errorId = useId()
  const locked = busy || full

  return (
    <li className="border-b border-dashed border-ink-500 last:border-b-0">
      <label
        className={classNames(
          'flex min-h-18 items-center gap-3 rounded-m px-1 py-1.5 has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ink-900',
          full ? 'cursor-not-allowed text-disabled-text' : 'cursor-pointer text-ink-900',
        )}
      >
        <input
          ref={inputRef}
          type="checkbox"
          className="sr-only"
          checked={checked}
          aria-label={label}
          // Not `disabled`: that would take the row out of reach, and drop the focus while it waits.
          aria-disabled={locked || undefined}
          aria-busy={busy || undefined}
          aria-describedby={classNames(busy && waitId, error !== undefined && errorId) || undefined}
          onChange={() => {
            if (!locked) onToggle()
          }}
          onKeyDown={onKeyDown}
        />
        <Emoji emoji={emoji} size="name" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-label font-bold break-words">{name}</span>
          <span className={classNames('block text-detail', !full && 'text-ink-700')}>{detail}</span>
        </span>
        <span
          aria-hidden="true"
          className={classNames(
            'grid size-10 shrink-0 place-items-center rounded-box border-2 text-ink-900',
            boxClassName(checked, busy, full),
          )}
        >
          {busy && <Spinner />}
          {!busy && checked && <Icon name="check" size={26} strokeWidth={3} />}
        </span>
      </label>
      {busy && (
        <span id={waitId} className="sr-only">
          {strings.saving}
        </span>
      )}
      {error !== undefined && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 pr-1 pb-2 pl-11 text-detail font-bold text-brick"
        >
          <span className="shrink-0">
            <Icon name="alert" size={22} strokeWidth={2.4} />
          </span>
          <span className="min-w-0">{error}</span>
        </p>
      )}
    </li>
  )
}
