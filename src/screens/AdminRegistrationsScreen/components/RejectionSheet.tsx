import { useState } from 'react'
import {
  isAlreadySettled,
  useRejectRegistration,
  type Registration,
} from '../../../api/registrations'
import { settledNote } from '../../../app/admin/useApproval'
import { useDesk } from '../../../app/admin/waitingRegistrations'
import { failureMessage } from '../../../app/failureMessage'
import { useToasts } from '../../../app/useToasts'
import { QuestionSheet } from '../../../components/QuestionSheet/QuestionSheet'
import { logger } from '../../../lib/logger'
import { strings } from '../strings'

const words = strings.rejection

export interface RejectionSheetProps {
  /** The account in question; nothing closes the sheet. */
  registration: Registration | undefined
  onClose: () => void
}

/** A plain yes or no: neither a word to type nor a code, since the account is empty and the person may come back. */
export function RejectionSheet({ registration, onClose }: RejectionSheetProps) {
  const rejection = useRejectRegistration()
  const { say } = useDesk()
  const toasts = useToasts()
  // The sheet keeps its words while it slides away.
  const [last, setLast] = useState(registration)
  if (registration !== undefined && registration !== last) setLast(registration)

  function close(): void {
    rejection.reset()
    onClose()
  }

  function confirm({ id, username }: Registration): void {
    logger.info('Rejecting a registration')
    say(undefined)
    rejection.mutate(id, {
      onSuccess: () => {
        toasts.success(words.done(username))
        close()
      },
      onError: (error) => {
        logger.warn('A registration was not rejected', { kind: error.failure.kind })
        if (!isAlreadySettled(error)) return
        say(settledNote(username, error))
        close()
      },
    })
  }

  return (
    <QuestionSheet
      open={registration !== undefined}
      title={words.title(last?.username ?? '')}
      text={words.text}
      confirm={words.confirm}
      pendingLabel={words.pending}
      variant="danger-outline"
      pending={rejection.isPending}
      error={rejection.error ? failureMessage(rejection.error.failure) : undefined}
      onConfirm={() => {
        if (registration !== undefined) confirm(registration)
      }}
      onClose={close}
    />
  )
}
