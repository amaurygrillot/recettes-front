import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useStartTwoFactorSetup } from '../../api/twoFactor'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import { startedSetup } from '../../app/twoFactorSetup/startedSetup'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { z } from '../../lib/zod'
import { strings } from './strings'

const { proof } = strings.twoFactor

const proofSchema = z.object({ currentPassword: z.string().min(1, proof.required) })
type ProofForm = z.infer<typeof proofSchema>

const EMPTY: ProofForm = { currentPassword: '' }

/**
 * « Activer »: the password first, since a session left open must not be enough to change the lock, then the
 * full-screen setup.
 */
export function useTwoFactorActivation() {
  const navigate = useNavigate()
  const toasts = useToasts()
  const start = useStartTwoFactorSetup()
  const [asking, setAsking] = useState(false)
  const form = useForm<ProofForm>({ resolver: zodResolver(proofSchema), defaultValues: EMPTY })
  const failure = start.error?.failure

  const submit = form.handleSubmit((typed) => {
    logger.info('Starting to protect the account')
    start.mutate(typed, {
      onSuccess: (setup) => {
        startedSetup.leave({ setup, purpose: 'activation' })
        void navigate(paths.twoFactorSetup)
      },
      onError: ({ failure: refusal }) => {
        logger.warn('The setup of the second factor could not start', { failure: refusal.kind })
        if (refusal.kind !== 'forbidden') return
        if (refusal.reason === 'two-factor-code-invalid') {
          // A password is not enough any more: it was activated elsewhere, and the card is about to say so.
          setAsking(false)
          toasts.info(strings.twoFactor.alreadyActive)
          return
        }
        form.setError(
          'currentPassword',
          { type: 'server', message: proof.wrong },
          { shouldFocus: true },
        )
      },
    })
  })

  return {
    asking,
    ask: () => {
      start.reset()
      form.reset(EMPTY)
      setAsking(true)
    },
    cancel: () => {
      setAsking(false)
    },
    register: form.register,
    error: form.formState.errors.currentPassword?.message,
    /** A `403` is said on the field, a `401` by the session dialog. */
    failureText:
      failure === undefined || failure.kind === 'forbidden' || failure.kind === 'unauthorized'
        ? undefined
        : failureMessage(failure),
    isPending: start.isPending,
    submit,
  }
}
