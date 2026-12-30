import { describe, expect, it } from 'vitest'
import {
  canRetry,
  PHOTO_SIZE_LIMIT,
  problemFromFailure,
  problemText,
  problemWithFile,
} from './photoFiles'
import { strings } from './strings'

const file = (type: string, size: number) =>
  Object.defineProperty(new File([''], 'photo', { type }), 'size', { value: size })

const problem = { status: 400, detail: undefined }

describe('the checks before a picture is sent', () => {
  it.each(['image/heic', 'image/webp', 'application/pdf'])('refuses %s', (type) => {
    expect(problemWithFile(file(type, 10))).toEqual({ kind: 'format' })
  })

  it('takes a file one byte under the limit, and refuses one that reaches it', () => {
    expect(problemWithFile(file('image/jpeg', PHOTO_SIZE_LIMIT - 1))).toBeUndefined()
    expect(problemWithFile(file('image/png', PHOTO_SIZE_LIMIT))).toEqual({ kind: 'size' })
    expect(PHOTO_SIZE_LIMIT).toBe(8_387_584)
  })
})

describe('what a refusal of the server means', () => {
  it.each([
    [{ kind: 'payload-too-large', ...problem }, '8 Mo maximum', false],
    [
      { kind: 'invalid-request', ...problem, reason: undefined },
      'Cette photo ne peut pas être lue ou est trop grande. Choisis-en une autre.',
      false,
    ],
    [
      { kind: 'unavailable', ...problem, retryAfterSeconds: 10, reason: undefined },
      'Service momentanément saturé, réessaie',
      true,
    ],
    [
      { kind: 'network' },
      'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
      true,
    ],
  ] as const)('says %o in its own words', (failure, words, retried) => {
    const found = problemFromFailure(failure)

    expect(problemText(found)).toBe(words)
    expect(canRetry(found)).toBe(retried)
  })

  it.each([
    [1, '1 seconde', 'Réessayer dans 1 s'],
    [12, '12 secondes', 'Réessayer dans 12 s'],
    [60, '1 minute', 'Réessayer dans 1 min'],
    [90, '2 minutes', 'Réessayer dans 2 min'],
  ])('says the server’s delay of %i s', (seconds, said, button) => {
    expect(strings.problems.rateLimited(seconds)).toBe(
      `Trop d’envois d’affilée, réessaie dans ${said}`,
    )
    expect(strings.retryIn(seconds)).toBe(button)
  })
})
