import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useLogin } from '../../api/auth'
import type { ApiFailure } from '../../api/failure'
import { failureMessage } from '../../app/failureMessage'
import { logger } from '../../lib/logger'
import { loginSchema, type LoginForm } from './loginSchema'
import { strings } from './strings'
import { useEnterSite } from './useEnterSite'

/**
 * A refused login is the one thing a 401 means here, an account still waiting for approval the
 * one 403; every other cause keeps its own sentence.
 */
function loginFailureText(failure: ApiFailure): string {
  if (failure.kind === 'unauthorized') return strings.rejected
  if (failure.kind === 'forbidden' && failure.reason === 'account-pending-approval') {
    return strings.pendingApproval
  }
  return failureMessage(failure)
}

/** The login form: validates, then logs in and goes back to the page that asked for it, or on to the code. */
export function useLoginForm(onCodeNeeded: (twoFactorToken: string) => void) {
  const enterSite = useEnterSite()
  const login = useLogin()
  const form = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const submit = form.handleSubmit((credentials) => {
    login.mutate(credentials, {
      onSuccess: (outcome) => {
        if (outcome.step === 'signed-in') {
          enterSite()
          return
        }
        logger.info('Password accepted: the account asks for a code')
        onCodeNeeded(outcome.twoFactorToken)
      },
    })
  })

  return {
    register: form.register,
    errors: form.formState.errors,
    isPending: login.isPending,
    /** The login was refused (401): the password is the field to retype. */
    rejected: login.error?.failure.kind === 'unauthorized',
    failureText: login.error === null ? null : loginFailureText(login.error.failure),
    submit,
  }
}
