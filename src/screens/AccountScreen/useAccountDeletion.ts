import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import type { ApiFailure } from '../../api/failure'
import { forgetDeletedAccount } from '../../api/privateData'
import { useSession } from '../../api/session'
import { useDeleteAccount } from '../../api/users'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import { useSessionNotice } from '../../app/useSessionNotice'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { accountDeletionSchema, type AccountDeletionForm } from './accountSchemas'
import { strings } from './strings'

const EMPTY: AccountDeletionForm = { currentPassword: '' }

/** Said on the field itself: the password is what is wrong (403) or missing (400). */
function fieldMessage(failure: ApiFailure): string | undefined {
  if (failure.kind === 'forbidden') return strings.currentPassword.wrong
  if (failure.kind === 'invalid-request') return strings.currentPassword.required
  return undefined
}

/** Said in the dialog, for a refusal no field can show; a `401` is the session dialog's to tell. */
function dialogMessage(failure: ApiFailure): string | undefined {
  if (fieldMessage(failure) !== undefined || failure.kind === 'unauthorized') return undefined
  const cause =
    failure.kind === 'conflict' && failure.reason === 'last-administrator'
      ? strings.deletion.lastAdministrator
      : failureMessage(failure)
  return strings.deletion.failure(cause)
}

/**
 * « Supprimer mon compte »: a question that says what goes and asks for the current password, then
 * the deletion. Once it is done the member is forgotten on this device (session, cache, storage) and
 * sent home with a notification. A session that ends while the question is up (the deletion's own
 * `401`, or any other request's) closes it: the session dialog takes over and says the account is
 * still there (`account-deletion` notice). See docs/account-deletion.md.
 */
export function useAccountDeletion() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toasts = useToasts()
  const session = useSession()
  const deletion = useDeleteAccount()
  const [asking, setAsking] = useState(false)
  const form = useForm<AccountDeletionForm>({
    resolver: zodResolver(accountDeletionSchema),
    defaultValues: EMPTY,
  })
  useSessionNotice(asking ? 'account-deletion' : undefined)

  const confirm = form.handleSubmit(({ currentPassword }) => {
    logger.info('Deleting the account')
    deletion.mutate(
      { currentPassword },
      {
        // Everything in this one callback: once the session ends, the page goes, and its callbacks with it.
        onSuccess: () => {
          logger.info('The account is deleted')
          forgetDeletedAccount(queryClient)
          toasts.success(strings.deletion.done)
          void navigate(paths.home, { replace: true })
        },
        onError: ({ failure }) => {
          logger.warn('The account was not deleted', { failure: failure.kind })
          const message = fieldMessage(failure)
          if (message !== undefined) {
            form.setError('currentPassword', { type: 'server', message }, { shouldFocus: true })
          } else {
            // No password stays in a field the member may never come back to.
            form.reset(EMPTY)
          }
        },
      },
    )
  })

  return {
    /** The question is on the screen, unless the session ended under it. */
    open: asking && session.status !== 'expired',
    pending: deletion.isPending,
    register: form.register,
    error: form.formState.errors.currentPassword?.message,
    /** What went wrong, for a failure the password field cannot show. */
    failure: deletion.error === null ? undefined : dialogMessage(deletion.error.failure),
    ask: () => {
      deletion.reset()
      form.reset(EMPTY)
      setAsking(true)
    },
    cancel: () => {
      setAsking(false)
    },
    confirm,
  }
}
