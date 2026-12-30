import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { ApiFailure } from '../../api/failure'
import {
  useDisableTwoFactor,
  useRenewRecoveryCodes,
  useStartTwoFactorSetup,
} from '../../api/twoFactor'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import { startedSetup } from '../../app/twoFactorSetup/startedSetup'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'

/** What the member asked for: each needs a code before anything happens. */
export type TwoFactorAction = 'newPhone' | 'newCodes' | 'off'

type Refuse = (failure: ApiFailure) => void

export function useTwoFactorActions() {
  const navigate = useNavigate()
  const toasts = useToasts()
  const start = useStartTwoFactorSetup()
  const renewal = useRenewRecoveryCodes()
  const disabling = useDisableTwoFactor()
  const [asked, setAsked] = useState<TwoFactorAction>()
  const [newCodes, setNewCodes] = useState<readonly string[]>()

  const onError =
    (refuse: Refuse) =>
    ({ failure }: { failure: ApiFailure }) => {
      logger.warn('A change of the second factor was refused', { failure: failure.kind })
      if (failure.kind !== 'conflict') {
        refuse(failure)
        return
      }
      // Changed elsewhere (another device, an administrator): no code will make the question right again.
      setAsked(undefined)
      toasts.failure({ message: failureMessage(failure) })
    }

  const run: Record<TwoFactorAction, (code: string, refuse: Refuse) => void> = {
    newPhone: (code, refuse) => {
      start.mutate(
        { code },
        {
          onSuccess: (setup) => {
            startedSetup.leave({ setup, purpose: 'new-phone' })
            void navigate(paths.twoFactorSetup)
          },
          onError: onError(refuse),
        },
      )
    },
    newCodes: (code, refuse) => {
      renewal.mutate(code, {
        onSuccess: (codes) => {
          setAsked(undefined)
          setNewCodes(codes)
        },
        onError: onError(refuse),
      })
    },
    off: (code, refuse) => {
      disabling.mutate(code, {
        onSuccess: () => {
          toasts.success(strings.off.done)
          void navigate(paths.account, { replace: true })
        },
        onError: onError(refuse),
      })
    },
  }

  return {
    asked,
    ask: setAsked,
    cancel: () => {
      setAsked(undefined)
    },
    confirm: (action: TwoFactorAction, code: string, refuse: Refuse) => {
      logger.info('Changing the second factor', { action })
      run[action](code, refuse)
    },
    isPending: start.isPending || renewal.isPending || disabling.isPending,
    /** The ten new codes, on the screen until they are put away. */
    newCodes,
    putCodesAway: () => {
      setNewCodes(undefined)
      toasts.success(strings.newCodes.done)
    },
  }
}
