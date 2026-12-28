import { z } from '../../lib/zod'
import {
  emailSchema,
  nameSchema,
  newPasswordSchema,
  usernameSchema,
} from '../../app/authValidation'

export const registerSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  // Both may stay empty: an empty one is simply not sent.
  firstname: nameSchema,
  lastname: nameSchema,
})

export type RegisterForm = z.infer<typeof registerSchema>
