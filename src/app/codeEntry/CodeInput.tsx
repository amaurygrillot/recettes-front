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

function ApplicationCodeInput({ entry, pending }: CodeInputProps) {
  const ref = useFocusOnMount<HTMLInputElement>()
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

function RecoveryCodeInput({ entry, pending }: CodeInputProps) {
  const ref = useFocusOnMount<HTMLInputElement>()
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
