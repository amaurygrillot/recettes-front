import { useState } from 'react'
import { useLogoutEverywhere } from '../../api/users'
import { useLeaveToLogin } from '../../app/loginNotice'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { failureNotice } from './failureNotice'
import { strings } from './strings'

/**
 * « Me déconnecter partout »: a question first (it ends the sessions of every device, this one
 * included), then the request, then the login screen, which says it is done. A failure closes the
 * question and says why in a notification; a `401` is the session dialog's to tell.
 */
export function useSignOutEverywhere() {
  const toasts = useToasts()
  const logoutEverywhere = useLogoutEverywhere()
  const leaveToLogin = useLeaveToLogin()
  const [asking, setAsking] = useState(false)

  function confirm(): void {
    logger.info('Ending the sessions of every device')
    logoutEverywhere.mutate(undefined, {
      onSuccess: () => {
        leaveToLogin('signed-out-everywhere')
      },
      onError: ({ failure }) => {
        logger.warn('The sessions were not ended', { failure: failure.kind })
        setAsking(false)
        if (failure.kind !== 'unauthorized') {
          toasts.failure({
            ...failureNotice(failure, confirm),
            message: strings.everywhere.failure,
          })
        }
      },
    })
  }

  return {
    asking,
    pending: logoutEverywhere.isPending,
    ask: () => {
      setAsking(true)
    },
    cancel: () => {
      setAsking(false)
    },
    confirm,
  }
}
