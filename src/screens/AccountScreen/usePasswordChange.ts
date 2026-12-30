import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useLogin } from '../../api/auth'
import type { ApiFailure } from '../../api/failure'
import type { Member } from '../../api/sessionStore'
import { useUpdateUser } from '../../api/users'
import { isCommonPassword, keepsPasswordRule } from '../../app/authValidation'
import { useLeaveToLogin } from '../../app/loginNotice'
import { paths } from '../../app/paths'
import { leaveCodeLogin } from '../../app/pendingCodeLogin'
import { strings as appStrings } from '../../app/strings'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { passwordChangeSchema, type PasswordChangeForm } from './accountSchemas'
import { failureNotice } from './failureNotice'
import { strings } from './strings'

const EMPTY: PasswordChangeForm = { currentPassword: '', password: '', confirmation: '' }

/** The field a refusal is said on: the current password (`403`, wrong or missing), or the new one (too common). */
function fieldRefusal(
  failure: ApiFailure,
): { field: 'currentPassword' | 'password'; message: string } | undefined {
  if (failure.kind === 'forbidden') {
    return { field: 'currentPassword', message: strings.currentPassword.wrong }
  }
  if (isCommonPassword(failure))
    return { field: 'password', message: appStrings.auth.passwordCommon }
  return undefined
}

/**
 * The password card: the current password proves who asks, the new one has the rule of the
 * registration. A new password ends every session of the account, this one included, so the member
 * is signed in again with it at once. An account with a second factor goes to the login screen for its
 * code; if signing in fails, that screen says why. Once changed the fields are emptied: no password stays on the screen.
 */
export function usePasswordChange(member: Member) {
  const toasts = useToasts()
  const updateUser = useUpdateUser()
  const login = useLogin()
  const leaveToLogin = useLeaveToLogin()
  const form = useForm<PasswordChangeForm>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: EMPTY,
  })
  const password = useWatch({ control: form.control, name: 'password' })

  function signInAgain(newPassword: string): void {
    login.mutate(
      { username: member.username, password: newPassword },
      {
        onSuccess: (outcome) => {
          if (outcome.step === 'code-needed') {
            logger.info('The new password needs a code: on to the second step of the login')
            leaveCodeLogin(outcome.twoFactorToken)
            leaveToLogin('password-changed', paths.account)
            return
          }
          logger.info('Signed in again with the new password')
          form.reset(EMPTY)
          toasts.success(strings.password.changed)
        },
        onError: ({ failure }) => {
          logger.warn('Could not sign in again after the password change', {
            failure: failure.kind,
          })
          leaveToLogin('password-changed', paths.account)
        },
      },
    )
  }

  const submit = form.handleSubmit(({ currentPassword, password: newPassword }) => {
    logger.info('Changing the password')
    updateUser.mutate(
      { password: newPassword, currentPassword },
      {
        onSuccess: () => {
          logger.info('Password changed: every session of the account has ended')
          signInAgain(newPassword)
        },
        onError: ({ failure }) => {
          const refusal = fieldRefusal(failure)
          if (refusal === undefined) {
            toasts.failure(failureNotice(failure, () => void submit()))
            return
          }
          form.setError(
            refusal.field,
            { type: 'server', message: refusal.message },
            { shouldFocus: true },
          )
        },
      },
    )
  })

  return {
    register: form.register,
    errors: form.formState.errors,
    isDirty: form.formState.isDirty,
    isPending: updateUser.isPending || login.isPending,
    ruleKept: keepsPasswordRule(password),
    submit,
  }
}
