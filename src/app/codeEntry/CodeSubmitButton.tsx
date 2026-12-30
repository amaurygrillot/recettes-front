import { Button, type ButtonVariant } from '../../components/Button/Button'
import { strings } from './strings'
import type { CodeEntry } from './useCodeEntry'

export interface CodeSubmitButtonProps {
  entry: CodeEntry
  pending: boolean
  /** What the code confirms, when it is not only « Valider ». */
  label?: string
  variant?: ButtonVariant
}

/**
 * Sends the code, or says how long to wait after too many tries. Sending is never automatic: a bad paste must
 * not cost a try.
 */
export function CodeSubmitButton({
  entry,
  pending,
  label = strings.submit,
  variant = 'primary',
}: CodeSubmitButtonProps) {
  const words = entry.waiting > 0 ? strings.submitIn(label, entry.waiting) : label
  return (
    <Button
      type="submit"
      variant={variant}
      fullWidth
      busy={pending}
      disabled={!entry.ready && !pending}
    >
      {pending ? strings.submitting : words}
    </Button>
  )
}
