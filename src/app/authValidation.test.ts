import { describe, expect, it } from 'vitest'
import { emailSchema, keepsPasswordRule, newPasswordSchema } from './authValidation'

describe('emailSchema', () => {
  it.each(['odile@exemple.fr', 'odile+cuisine@exemple.fr', ' odile@exemple.fr '])(
    'accepts %s, without its stray spaces',
    (email) => {
      expect(emailSchema.parse(email)).toBe(email.trim())
    },
  )

  it('asks for an address when there is none', () => {
    const result = emailSchema.safeParse('   ')

    expect(result.error?.issues[0]?.message).toBe('Indique ton adresse e-mail.')
  })

  it.each(['odile', 'odile@exemple', '@exemple.fr', 'odile @exemple.fr'])(
    'says %s does not look like an address, with an example',
    (email) => {
      const result = emailSchema.safeParse(email)

      expect(result.error?.issues[0]?.message).toBe(
        "Cette adresse e-mail n'a pas l'air valide. Exemple : prenom@exemple.fr",
      )
    },
  )

  it('refuses an address longer than the back end accepts', () => {
    const tooLong = `${'a'.repeat(250)}@exemple.fr`

    expect(emailSchema.safeParse(tooLong).success).toBe(false)
  })
})

describe('newPasswordSchema', () => {
  const TOO_LONG = 'Trop long : 72 caractères au plus, moins avec des accents.'

  it('accepts 12 to 72 plain characters, spaces included', () => {
    expect(newPasswordSchema.safeParse('douze carac.').success).toBe(true)
    expect(newPasswordSchema.safeParse('x'.repeat(72)).success).toBe(true)
  })

  it('says the rule itself when the password is empty or too short', () => {
    expect(newPasswordSchema.safeParse('').error?.issues[0]?.message).toBe('12 caractères minimum')
    expect(newPasswordSchema.safeParse('onze carac.').error?.issues[0]?.message).toBe(
      '12 caractères minimum',
    )
  })

  it('refuses more than 72 bytes, as the server counts them: an accent takes two', () => {
    expect(newPasswordSchema.safeParse('x'.repeat(73)).error?.issues[0]?.message).toBe(TOO_LONG)
    expect(newPasswordSchema.safeParse('é'.repeat(36)).success).toBe(true)
    expect(newPasswordSchema.safeParse('é'.repeat(37)).error?.issues[0]?.message).toBe(TOO_LONG)
  })

  it('refuses more than 128 characters', () => {
    expect(newPasswordSchema.safeParse('x'.repeat(129)).error?.issues[0]?.message).toBe(TOO_LONG)
  })
})

describe('keepsPasswordRule', () => {
  it('is kept from the 12th character on', () => {
    expect(keepsPasswordRule('12345678901')).toBe(false)
    expect(keepsPasswordRule('123456789012')).toBe(true)
  })
})
