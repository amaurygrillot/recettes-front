import type { ApiFailure } from '../api/failure'
import { z } from '../lib/zod'
import { strings } from './strings'

/** The limits of the contract (`CreateUserRequest`, `ResetPasswordRequest`), mirrored for an early answer. */
export const USERNAME_LENGTH = { min: 3, max: 50 } as const
export const PASSWORD_LENGTH = { min: 12, max: 128 } as const
/** BCrypt reads 72 bytes at most: 72 plain letters, fewer with accents (two bytes each in UTF-8). */
export const PASSWORD_MAX_BYTES = 72
export const EMAIL_MAX_LENGTH = 254
export const NAME_MAX_LENGTH = 100

/** 3 to 50 characters, without the stray spaces. */
export const usernameSchema = z
  .string()
  .trim()
  .min(1, strings.auth.usernameRequired)
  .min(USERNAME_LENGTH.min, strings.auth.usernameTooShort)
  .max(USERNAME_LENGTH.max, strings.auth.usernameTooLong)

/** A first or last name: optional (an empty one is not sent), 100 characters at most once trimmed. */
export const nameSchema = z.string().trim().max(NAME_MAX_LENGTH, strings.auth.nameTooLong)

/** The shape of an address and nothing else: whether an account exists is the server's secret. */
export const emailSchema = z
  .string()
  .trim()
  .min(1, strings.auth.emailRequired)
  .pipe(z.email(strings.auth.emailInvalid))
  .pipe(z.string().max(EMAIL_MAX_LENGTH, strings.auth.emailInvalid))

const utf8 = new TextEncoder()

/**
 * 12 to 128 characters, as typed (spaces count), and 72 bytes at most in UTF-8, as the back end
 * measures them (docs/password-policy.md in recettes-back). Too short and empty say the rule itself.
 * Whether a password is one of the most used is the server's list: a typed `400` (`common-password`).
 */
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_LENGTH.min, strings.auth.passwordRule)
  .max(PASSWORD_LENGTH.max, strings.auth.passwordTooLong)
  .refine(
    (password) => utf8.encode(password).length <= PASSWORD_MAX_BYTES,
    strings.auth.passwordTooLong,
  )

/** Whether the rule « 12 caractères minimum » is kept by what has been typed so far. */
export function keepsPasswordRule(password: string): boolean {
  return password.length >= PASSWORD_LENGTH.min
}

/** The server refused the new password as one of the most used (a typed `400`): said on its field. */
export function isCommonPassword(failure: ApiFailure): boolean {
  return failure.kind === 'invalid-request' && failure.reason === 'common-password'
}
