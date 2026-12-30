import { Button } from '../../components/Button/Button'
import { SubmitButton } from '../../components/SubmitButton/SubmitButton'
import { strings } from './strings'
import type { CodeEntry } from './useCodeEntry'

/** « Valider », which says how long to wait after too many tries. Sending is never automatic: a bad paste must not cost a try. */
export function CodeSubmitButton({ entry, pending }: { entry: CodeEntry; pending: boolean }) {
  if (entry.waiting > 0) {
    return (
      <Button type="submit" disabled fullWidth>
        {strings.submitIn(entry.waiting)}
      </Button>
    )
  }
  return (
    <SubmitButton
      pending={pending}
      disabled={!entry.ready}
      label={strings.submit}
      pendingLabel={strings.submitting}
    />
  )
}
