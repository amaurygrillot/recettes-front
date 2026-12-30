import { describe, expect, it } from 'vitest'
import type { ApiFailure } from '../api/failure'
import { failureMessage, feedFailureText, nextPageFailureText } from './failureMessage'

const problem = { status: 400, detail: undefined }

const KINDS: readonly ApiFailure[] = [
  { kind: 'network' },
  { kind: 'invalid-request', ...problem, reason: undefined },
  { kind: 'unauthorized', ...problem, reason: undefined },
  { kind: 'forbidden', ...problem, reason: undefined },
  { kind: 'not-found', ...problem },
  { kind: 'conflict', ...problem, reason: undefined },
  { kind: 'payload-too-large', ...problem },
  { kind: 'rate-limited', ...problem, retryAfterSeconds: 30 },
  { kind: 'unavailable', ...problem, retryAfterSeconds: 30, reason: undefined },
  { kind: 'server-error', ...problem },
  { kind: 'unexpected', status: undefined, detail: undefined },
]

describe('failureMessage', () => {
  it('has a sentence for every kind of failure, and no two kinds share one', () => {
    const messages = KINDS.map(failureMessage)

    expect(messages.every((message) => message.length > 0)).toBe(true)
    expect(new Set(messages).size).toBe(KINDS.length)
  })

  it('has a sentence even for an abort, which no screen shows', () => {
    expect(failureMessage({ kind: 'aborted' })).not.toBe('')
  })

  it.each([
    [30, 'dans 30 secondes'],
    [1, 'dans 1 seconde'],
    [undefined, 'dans un instant'],
  ])('tells how long to wait (%s s)', (retryAfterSeconds, delay) => {
    expect(failureMessage({ kind: 'rate-limited', ...problem, retryAfterSeconds })).toBe(
      `Tu vas un peu vite. Réessaie ${delay}.`,
    )
    expect(
      failureMessage({ kind: 'unavailable', ...problem, retryAfterSeconds, reason: undefined }),
    ).toBe(`Le serveur est très sollicité. Réessaie ${delay}.`)
  })
})

describe('feedFailureText', () => {
  it('words a missing connection in its own way', () => {
    expect(feedFailureText({ kind: 'network' })).toEqual({
      title: 'Je fais une petite sieste',
      description:
        "Pas de connexion pour le moment. Vérifie ta connexion internet, puis réessaie. Tes recettes t'attendent.",
    })
  })

  it.each(KINDS.filter((failure) => failure.kind !== 'network'))(
    'gives any other cause a common title and the sentence of its cause (%j)',
    (failure) => {
      expect(feedFailureText(failure)).toEqual({
        title: 'Impossible de charger les recettes',
        description: failureMessage(failure),
      })
    },
  )
})

describe('nextPageFailureText', () => {
  it('keeps the short sentence for a missing connection', () => {
    expect(nextPageFailureText({ kind: 'network' })).toBe('Impossible de charger la suite.')
  })

  it('gives the sentence of the cause otherwise', () => {
    const failure: ApiFailure = {
      kind: 'unavailable',
      ...problem,
      retryAfterSeconds: 30,
      reason: undefined,
    }

    expect(nextPageFailureText(failure)).toBe(
      'Le serveur est très sollicité. Réessaie dans 30 secondes.',
    )
  })
})
