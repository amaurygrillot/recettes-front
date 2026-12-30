import { useState } from 'react'
import type { ApiFailure } from '../../api/failure'
import {
  useCompleteTwoFactorSetup,
  useVerifyTwoFactorSetup,
  type TwoFactorSetup,
} from '../../api/twoFactor'
import { logger } from '../../lib/logger'
import { useCodeEntry } from '../codeEntry/useCodeEntry'
import { failureMessage } from '../failureMessage'

type Step =
  | { readonly name: 'scan' }
  | { readonly name: 'verify' }
  | { readonly name: 'codes'; readonly codes: readonly string[]; readonly setupToken: string }

export interface TwoFactorSetupOptions {
  /** What the first call answered. */
  setup: TwoFactorSetup
  /** The token of a login that waits for this; nothing for a member who is logged in. */
  limitedToken?: string | undefined
  /** The second factor is active, and the session goes on (or starts) with it. */
  onDone: () => void
  /** Too long since it began, or another one was finished meanwhile: it has to start again. */
  onExpired: () => void
}

/** A login that waited too long is told as a `401`, a setup that did as a `409`. */
function isExpired(failure: ApiFailure, limited: boolean): boolean {
  if (failure.kind === 'conflict') return failure.reason === 'two-factor-setup-expired'
  return limited && failure.kind === 'unauthorized'
}

/** The three steps: scan, check the phone's first code, put the recovery codes away. Nothing is active before the end. */
export function useTwoFactorSetup({
  setup,
  limitedToken,
  onDone,
  onExpired,
}: TwoFactorSetupOptions) {
  const [step, setStep] = useState<Step>({ name: 'scan' })
  const entry = useCodeEntry()
  const verification = useVerifyTwoFactorSetup(limitedToken)
  const completion = useCompleteTwoFactorSetup(limitedToken)

  function refused(failure: ApiFailure, sayIt: (failure: ApiFailure) => void): void {
    logger.warn('A step of the second factor was refused', { failure: failure.kind })
    if (isExpired(failure, limitedToken !== undefined)) onExpired()
    else sayIt(failure)
  }

  return {
    step,
    entry,
    isVerifying: verification.isPending,
    isFinishing: completion.isPending,
    finishFailure: completion.error === null ? undefined : failureMessage(completion.error.failure),
    showCode: () => {
      setStep({ name: 'scan' })
    },
    askForCode: () => {
      setStep({ name: 'verify' })
    },
    verify: () => {
      if (!entry.ready || verification.isPending) return
      verification.mutate(
        { setupToken: setup.setupToken, code: entry.code },
        {
          onSuccess: ({ recoveryCodes, setupToken }) => {
            logger.info('The phone gives the right codes: on to the recovery codes')
            setStep({ name: 'codes', codes: recoveryCodes, setupToken })
          },
          onError: ({ failure }) => {
            refused(failure, entry.refuse)
          },
        },
      )
    },
    finish: () => {
      if (step.name !== 'codes' || completion.isPending) return
      completion.mutate(step.setupToken, {
        onSuccess: () => {
          logger.info('The second factor is active')
          onDone()
        },
        onError: ({ failure }) => {
          refused(failure, () => undefined)
        },
      })
    },
  }
}
