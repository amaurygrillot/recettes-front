import { useEffect, type RefObject } from 'react'
import { CodeField } from '../../components/CodeField/CodeField'
import { TextField } from '../../components/TextField/TextField'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { strings } from './strings'
import type { CodeEntry } from './useCodeEntry'

export interface CodeInputProps {
  entry: CodeEntry
  /** The code is being checked. */
  pending: boolean
}

/** The field of the kind of code being typed. Either takes the focus as it appears: the code can be pasted at once. */
export function CodeInput(props: CodeInputProps) {
  return props.entry.kind === 'recovery' ? (
    <RecoveryCodeInput {...props} />
  ) : (
    <ApplicationCodeInput {...props} />
  )
}

/**
 * The first focus, and the one after a refusal: the message is then read with the field, and the next code can be
 * typed without touching it again.
 */
function useCodeFocus({ entry, pending }: CodeInputProps): RefObject<HTMLInputElement | null> {
  const ref = useFocusOnMount<HTMLInputElement>()
  const refused = entry.fieldError !== undefined && !pending
  useEffect(() => {
    if (refused) ref.current?.focus()
  }, [refused, ref])
  return ref
}

function ApplicationCodeInput(props: CodeInputProps) {
  const { entry, pending } = props
  const ref = useCodeFocus(props)
  return (
    <CodeField
      ref={ref}
      value={entry.code}
      onChange={entry.setCode}
      error={entry.fieldError}
      disabled={entry.waiting > 0}
      readOnly={pending}
    />
  )
}

function RecoveryCodeInput(props: CodeInputProps) {
  const { entry, pending } = props
  const ref = useCodeFocus(props)
  return (
    <TextField
      ref={ref}
      label={strings.recoveryLabel}
      placeholder={strings.recoveryPlaceholder}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      maxLength={32}
      value={entry.code}
      onChange={(event) => {
        entry.setCode(event.target.value)
      }}
      error={entry.fieldError}
      disabled={entry.waiting > 0}
      readOnly={pending}
    />
  )
}
