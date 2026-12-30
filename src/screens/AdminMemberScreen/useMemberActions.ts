import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { ApiFailure } from '../../api/failure'
import { useMemberAction, type Member, type MemberAction } from '../../api/members'
import { useCodeStep } from '../../app/codeEntry/useCodeStep'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { actions, conflicts } from './strings'

function reasonFor(failure: ApiFailure, username: string): string {
  const known =
    failure.kind === 'conflict' && failure.reason !== undefined
      ? conflicts[failure.reason]
      : undefined
  return known?.(username) ?? failureMessage(failure)
}

/**
 * What can be done to this account: which question is open, what is under way, and what to say after. Whether a
 * plain question also needs a code is the server's to say (`useCodeStep`): it does for another administrator.
 */
export function useMemberActions({ id, username }: Member, askedFirst?: MemberAction) {
  const [asked, setAsked] = useState<MemberAction | undefined>(askedFirst)
  const [justNamed, setJustNamed] = useState(false)
  const request = useMemberAction()
  const codeStep = useCodeStep()
  const toasts = useToasts()
  const navigate = useNavigate()

  function close(): void {
    setAsked(undefined)
    codeStep.close()
    request.reset()
  }

  function done(action: MemberAction): void {
    logger.info('An administrator acted on an account', { action })
    close()
    setJustNamed(action === 'name')
    if (action !== 'name') toasts.success(actions[action].done(username))
    if (action === 'delete') void navigate(paths.adminMembers)
  }

  function run(action: MemberAction, code?: string, refuse?: (failure: ApiFailure) => void): void {
    request.mutate(
      { id, action, code },
      {
        onSuccess: () => {
          done(action)
        },
        onError: ({ failure }) => {
          if (codeStep.takes(failure, refuse)) return
          logger.warn('An action on an account was refused', { action, kind: failure.kind })
          // The account is not what the page shows any more: the question has no sense left.
          const settled = failure.kind === 'conflict' || failure.kind === 'not-found'
          if (asked !== undefined && !settled) {
            refuse?.(failure)
            return
          }
          close()
          if (failure.kind === 'unauthorized') return
          toasts.failure({
            message: actions[action].failed,
            detail: reasonFor(failure, username),
          })
        },
      },
    )
  }

  return {
    asked,
    ask: setAsked,
    close,
    run,
    /** A code is wanted for the question that was just answered. */
    codeWanted: codeStep.asking,
    pending: request.isPending ? request.variables.action : undefined,
    /** Why a plain question did not go through; the sheets of a code say it themselves. */
    error: request.error === null ? undefined : failureMessage(request.error.failure),
    justNamed,
  }
}

export type MemberActionsState = ReturnType<typeof useMemberActions>
