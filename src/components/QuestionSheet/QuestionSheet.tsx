import { BottomSheet } from '../BottomSheet/BottomSheet'
import { Button, type ButtonVariant } from '../Button/Button'
import { ErrorBanner } from '../ErrorBanner/ErrorBanner'
import { strings } from './strings'

export interface QuestionSheetProps {
  open: boolean
  title: string
  /** What happens then, and what does not. */
  text: string
  confirm: string
  /** On the button while it is under way. */
  pendingLabel: string
  variant?: ButtonVariant
  pending: boolean
  /** Why it did not work: the question stays, to try again. */
  error?: string | undefined
  onConfirm: () => void
  onClose: () => void
}

/** A plain yes or no in a sheet, for what can be undone or costs little. */
export function QuestionSheet({
  open,
  title,
  text,
  confirm,
  pendingLabel,
  variant = 'secondary',
  pending,
  error,
  onConfirm,
  onClose,
}: QuestionSheetProps) {
  return (
    <BottomSheet
      open={open}
      title={title}
      locked={pending}
      onOpenChange={(next) => {
        if (!next && !pending) onClose()
      }}
    >
      <div className="flex flex-col gap-4 pt-1.5">
        <p className="text-body text-ink-900">{text}</p>
        {error !== undefined && <ErrorBanner message={error} />}
        <Button variant={variant} fullWidth busy={pending} onClick={onConfirm}>
          {pending ? pendingLabel : confirm}
        </Button>
        <Button variant="quiet" size="medium" disabled={pending} onClick={onClose}>
          {strings.cancel}
        </Button>
      </div>
    </BottomSheet>
  )
}
