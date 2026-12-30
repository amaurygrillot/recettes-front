import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { Button, type ButtonVariant } from '../../components/Button/Button'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import type { ApiFailure } from '../../api/failure'
import { CodeInput } from './CodeInput'
import { CodeSubmitButton } from './CodeSubmitButton'
import { strings } from './strings'
import { useCodeEntry } from './useCodeEntry'

interface CodeQuestion {
  /** What the code is for, and what happens then. */
  text: string
  /** What it does: « Désactiver ». */
  confirm: string
  variant?: ButtonVariant
  /** A recovery code is accepted too (never to confirm an administrator's action). */
  withRecovery?: boolean
  pending: boolean
  /** Sends the code; `refuse` is given what the server answers instead of accepting it. */
  onSubmit: (code: string, refuse: (failure: ApiFailure) => void) => void
  onClose: () => void
}

export interface CodeSheetProps extends CodeQuestion {
  open: boolean
  title: string
}

/** Asks for a code before something that needs one. Leaving it does nothing; while the code is checked it stays. */
export function CodeSheet({ open, title, ...question }: CodeSheetProps) {
  const { pending, onClose } = question
  return (
    <BottomSheet
      open={open}
      title={title}
      locked={pending}
      onOpenChange={(next) => {
        if (!next && !pending) onClose()
      }}
    >
      <CodeQuestionForm {...question} />
    </BottomSheet>
  )
}

/** Inside the sheet, so that each opening starts from an empty field. */
function CodeQuestionForm({
  text,
  confirm,
  variant = 'primary',
  withRecovery = false,
  pending,
  onSubmit,
  onClose,
}: CodeQuestion) {
  const entry = useCodeEntry()
  return (
    <form
      noValidate
      className="flex flex-col gap-4 pt-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        // React carries it through the portal: a form around the sheet must not be sent with it.
        event.stopPropagation()
        if (entry.ready && !pending) onSubmit(entry.code.trim(), entry.refuse)
      }}
    >
      <p className="text-body text-ink-900">{text}</p>
      {entry.bannerText && <ErrorBanner message={entry.bannerText} />}
      <CodeInput entry={entry} pending={pending} />
      <CodeSubmitButton entry={entry} pending={pending} label={confirm} variant={variant} />
      <div className="flex flex-col gap-1">
        {withRecovery && (
          <Button
            variant="quiet"
            size="medium"
            fullWidth
            disabled={pending}
            onClick={entry.switchKind}
          >
            {entry.kind === 'recovery' ? strings.useApplication : strings.useRecovery}
          </Button>
        )}
        <Button variant="quiet" size="medium" fullWidth disabled={pending} onClick={onClose}>
          {strings.cancel}
        </Button>
      </div>
    </form>
  )
}
