import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { ApiFailure } from '../../api/failure'
import { useCreateUser } from '../../api/users'
import { failureMessage } from '../../app/failureMessage'
import { strings as appStrings } from '../../app/strings'
import { isCommonPassword, keepsPasswordRule } from '../../app/authValidation'
import { logger } from '../../lib/logger'
import { conflictedField } from '../../app/conflictedField'
import { registerSchema, type RegisterForm } from './registerSchema'
import { strings } from './strings'

/** An optional field left empty is not sent at all. */
function accountFrom({ firstname, lastname, ...required }: RegisterForm) {
  return {
    ...required,
    ...(firstname === '' ? {} : { firstname }),
    ...(lastname === '' ? {} : { lastname }),
  }
}

/** What to say on top of the form: nothing for a refusal a field already says, the cause otherwise. */
function bannerText(failure: ApiFailure | undefined): string | undefined {
  if (failure === undefined || conflictedField(failure) !== undefined || isCommonPassword(failure))
    return undefined
  return failure.kind === 'conflict' ? strings.conflictUnknown : failureMessage(failure)
}

/**
 * The registration: validates and creates the account, which then waits for an administrator's
 * approval before it can sign in (the welcome screen says so). A `409` goes to the field it is about,
 * and so does a password the server finds too common (a typed `400`).
 */
export function useRegistration() {
  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', email: '', password: '', firstname: '', lastname: '' },
  })
  const password = useWatch({ control: form.control, name: 'password' })
  const createUser = useCreateUser()
  const [newMember, setNewMember] = useState<string | undefined>()

  const submit = form.handleSubmit((values) => {
    logger.info('Registering an account')
    createUser.mutate(accountFrom(values), {
      onSuccess: () => {
        logger.info('Account created, waiting for approval')
        setNewMember(values.username)
      },
      onError: (error) => {
        if (isCommonPassword(error.failure)) {
          logger.info('Registration refused: the password is a common one')
          form.setError(
            'password',
            { type: 'server', message: appStrings.auth.passwordCommon },
            { shouldFocus: true },
          )
          return
        }
        const field = conflictedField(error.failure)
        if (field === undefined) return
        logger.info('Registration refused: that field is already taken', { field })
        form.setError(
          field,
          { type: 'server', message: appStrings.auth.conflict[field] },
          { shouldFocus: true },
        )
      },
    })
  })

  return {
    register: form.register,
    errors: form.formState.errors,
    passwordRuleKept: keepsPasswordRule(password),
    isPending: createUser.isPending,
    failureText: bannerText(createUser.error?.failure),
    submit,
    /** Set once the account exists: who to welcome. */
    newMember,
  }
}
