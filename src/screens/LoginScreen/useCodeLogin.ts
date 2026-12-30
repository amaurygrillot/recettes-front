import { useQueryClient } from '@tanstack/react-query'
import { useLoginWithCode } from '../../api/auth'
import { ApiRequestError, type ApiFailure } from '../../api/failure'
import { readTwoFactorStatus } from '../../api/twoFactor'
import { useCodeEntry } from '../../app/codeEntry/useCodeEntry'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'
import { useEnterSite } from './useEnterSite'

function isTooLate(failure: ApiFailure): boolean {
  return failure.kind === 'unauthorized' && failure.reason === 'two-factor-login-expired'
}

/** The second step of the login: a code of the application, or a recovery code, which says how many are left. */
export function useCodeLogin(twoFactorToken: string, onTooLate: () => void) {
  const entry = useCodeEntry()
  const login = useLoginWithCode()
  const enterSite = useEnterSite()
  const toasts = useToasts()
  const queryClient = useQueryClient()

  async function sayCodesLeft(): Promise<void> {
    try {
      const { recoveryCodesLeft } = await readTwoFactorStatus(queryClient)
      toasts.success(strings.recovery.left(recoveryCodesLeft))
    } catch (error) {
      // Only a reminder: the member is in, and « Compte » says it too.
      const failure = error instanceof ApiRequestError ? error.failure.kind : 'unknown'
      logger.warn('Could not say how many recovery codes are left', { failure })
    }
  }

  function submit(): void {
    if (!entry.ready || login.isPending) return
    logger.info('Sending the second step of the login', { kind: entry.kind })
    login.mutate(
      { twoFactorToken, code: entry.code.trim() },
      {
        onSuccess: () => {
          if (entry.kind === 'recovery') void sayCodesLeft()
          enterSite()
        },
        onError: ({ failure }) => {
          logger.warn('The second step of the login was refused', { failure: failure.kind })
          if (isTooLate(failure)) onTooLate()
          else entry.refuse(failure)
        },
      },
    )
  }

  return { entry, isPending: login.isPending, submit }
}
