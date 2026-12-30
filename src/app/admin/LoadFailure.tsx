import { Button } from '../../components/Button/Button'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { strings } from './strings'

/** « La liste ne se charge pas. », and the way to ask again. */
export function LoadFailure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <>
      <ErrorBanner message={message} />
      <Button variant="secondary" size="medium" icon="refresh" fullWidth onClick={onRetry}>
        {strings.retry}
      </Button>
    </>
  )
}
