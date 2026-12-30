import { useId, type ComponentProps } from 'react'
import { classNames } from '../../lib/classNames'
import { FieldLabel, FieldMessage } from '../TextField/fieldParts'
import { CODE_LENGTH, nextCode } from './nextCode'
import { strings } from './strings'
import { CODE_PERIOD_SECONDS, useCodePeriod } from './useCodePeriod'

export interface CodeFieldProps {
  /** The digits typed so far, and nothing else. */
  value: string
  onChange: (code: string) => void
  label?: string
  /** The code was refused: the cells keep it in brick, and the next keystroke starts a new one. */
  error?: string | undefined
  /** Too many tries: nothing can be typed for now. */
  disabled?: boolean
  /** The code is being checked: it stays as it is. */
  readOnly?: boolean
  ref?: ComponentProps<'input'>['ref']
}

const CELLS = Array.from({ length: CODE_LENGTH }, (_, index) => index)

/** The application shows its code in two groups of three. */
const SECOND_GROUP = CODE_LENGTH / 2

function cellLook(disabled: boolean, refused: boolean): string {
  if (disabled) return 'border-2 border-dashed border-disabled-border bg-disabled-bg'
  if (refused) return 'border-3 border-brick bg-brick-wash'
  return 'border-2 border-ink-500 bg-paper-50'
}

/** How long the code on the phone still lasts: a small bar and its words, never announced (it moves every second). */
function CodePeriod() {
  const left = useCodePeriod()
  return (
    <div className="flex items-center gap-2 text-detail text-ink-700">
      <span
        aria-hidden="true"
        className="h-2 w-16 shrink-0 overflow-hidden rounded-pill border border-ink-500 bg-paper-50"
      >
        <span
          className="block h-full bg-ink-500"
          style={{ width: `${(left / CODE_PERIOD_SECONDS) * 100}%` }}
        />
      </span>
      {strings.changesIn(left)}
    </div>
  )
}

/**
 * The six digits of an authenticator application. One real field lies over six drawn cells: a code can be
 * pasted, the phone can suggest it, and assistive technology meets a single field.
 */
export function CodeField({
  value,
  onChange,
  label = strings.label,
  error,
  disabled = false,
  readOnly = false,
  ref,
}: CodeFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const refused = error !== undefined
  const active = Math.min(value.length, CODE_LENGTH - 1)

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} label={label} note={undefined} />
      <div className="group relative">
        <div aria-hidden="true" className="flex gap-1.5">
          {CELLS.map((index) => (
            <span
              key={index}
              className={classNames(
                'grid h-16 max-w-14 flex-1 place-items-center rounded-m font-title text-state-title text-ink-900',
                cellLook(disabled, refused),
                index === SECOND_GROUP && 'ml-2.5',
                index === active &&
                  'group-focus-within:outline-3 group-focus-within:outline-offset-2 group-focus-within:outline-ink-900',
              )}
            >
              {value[index]}
            </span>
          ))}
        </div>
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={refused || undefined}
          aria-describedby={refused ? messageId : undefined}
          onChange={(event) => {
            onChange(nextCode(value, event.target.value, refused))
          }}
          onSelect={({ currentTarget }) => {
            // The cells show no caret: typing always goes on after the last digit.
            const end = currentTarget.value.length
            if (currentTarget.selectionStart !== end) currentTarget.setSelectionRange(end, end)
          }}
          className="absolute inset-0 size-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent focus-visible:outline-none disabled:cursor-not-allowed"
        />
      </div>
      {refused ? (
        <FieldMessage
          id={messageId}
          status="error"
          message={error}
          counter={undefined}
          counterLabel={() => ''}
        />
      ) : (
        !disabled && <CodePeriod />
      )}
    </div>
  )
}
