import { z } from '../../lib/zod'
import {
  emailSchema,
  nameSchema,
  newPasswordSchema,
  usernameSchema,
} from '../../app/authValidation'
import { strings } from './strings'

/**
 * The profile card, for a member whose saved username is `savedUsername`: another username needs the
 * current password, the names alone do not (it is then not sent).
 */
export function profileSchema(savedUsername: string) {
  return z
    .object({
      username: usernameSchema,
      // Both may be empty: an empty one that was not changed is not sent.
      firstname: nameSchema,
      lastname: nameSchema,
      currentPassword: z.string(),
    })
    .refine(
      ({ username, currentPassword }) => username === savedUsername || currentPassword !== '',
      { path: ['currentPassword'], error: strings.currentPassword.required },
    )
}
export type ProfileForm = z.infer<ReturnType<typeof profileSchema>>

export const emailChangeSchema = z.object({
  email: emailSchema,
  currentPassword: z.string().min(1, strings.currentPassword.required),
})
export type EmailChangeForm = z.infer<typeof emailChangeSchema>

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, strings.currentPassword.required),
    password: newPasswordSchema,
    confirmation: z.string(),
  })
  .refine(({ password, confirmation }) => password === confirmation, {
    path: ['confirmation'],
    error: strings.password.mismatch,
  })
export type PasswordChangeForm = z.infer<typeof passwordChangeSchema>

export const accountDeletionSchema = z.object({
  currentPassword: z.string().min(1, strings.currentPassword.required),
})
export type AccountDeletionForm = z.infer<typeof accountDeletionSchema>
