import { describe, expect, it } from 'vitest'
import type { ApiFailure } from '../../api/failure'
import { aList } from '../../test/fakeLists'
import { comparableName, listFormProblem } from './listFormProblem'

const info = { status: 400, detail: 'English words from the server' }
const create = { mode: 'create', name: 'noel', lists: undefined, editedId: undefined } as const

const conflict = (
  reason: 'recipe-list-name-taken' | 'too-many-recipe-lists' | undefined,
): ApiFailure => ({
  kind: 'conflict',
  status: 409,
  detail: 'Recipe list name is already taken',
  reason,
})

describe('comparableName', () => {
  it.each([
    ['  Noël ', 'noel'],
    ['Mes   desserts', 'mes desserts'],
    ['À TESTER', 'a tester'],
  ])('reads « %s » as « %s »', (typed, compared) => {
    expect(comparableName(typed)).toBe(compared)
  })

  it('keeps « Mes desserts » and « Mesdesserts » apart', () => {
    expect(comparableName('Mes desserts')).not.toBe(comparableName('Mesdesserts'))
  })
})

describe('listFormProblem', () => {
  it('puts a name the server refuses under the name, in our words and not the server’s', () => {
    const problem = listFormProblem({ kind: 'invalid-request', ...info, reason: undefined }, create)

    expect(problem).toEqual({
      field: 'Ce nom doit contenir au moins une lettre, un chiffre ou un émoji visible.',
      outcome: 'ask',
    })
  })

  it('cites the list that has the name as it is written, not as it was typed', () => {
    const lists = [aList({ id: 'a', name: 'Noël' }), aList({ id: 'b', name: 'À tester' })]

    expect(listFormProblem(conflict('recipe-list-name-taken'), { ...create, lists })).toEqual({
      field: 'Tu as déjà une liste qui s’appelle Noël.',
      outcome: 'ask',
    })
  })

  it('does not take the list being renamed for another list with that name', () => {
    const lists = [aList({ id: 'a', name: 'Noël' })]

    expect(
      listFormProblem(conflict('recipe-list-name-taken'), {
        mode: 'edit',
        name: 'noel',
        lists,
        editedId: 'a',
      }),
    ).toMatchObject({ field: 'Tu as déjà une liste avec ce nom.' })
  })

  it('does not guess at a conflict the contract does not type', () => {
    expect(listFormProblem(conflict(undefined), create)).toEqual({
      banner: 'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
      outcome: 'ask',
    })
  })

  it('says only that a name exists when no list is known to have it', () => {
    expect(listFormProblem(conflict('recipe-list-name-taken'), create)).toEqual({
      field: 'Tu as déjà une liste avec ce nom.',
      outcome: 'ask',
    })
  })

  it('stops at « Fermer » when 50 lists are reached', () => {
    expect(listFormProblem(conflict('too-many-recipe-lists'), create)).toEqual({
      banner:
        'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
      outcome: 'limit',
    })
  })

  it('stops at « Voir mes listes » when the list is gone', () => {
    expect(listFormProblem({ kind: 'not-found', ...info }, { ...create, mode: 'edit' })).toEqual({
      banner: 'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
      outcome: 'gone',
    })
  })

  it('keeps what was typed and offers to try again after a lost connection', () => {
    expect(listFormProblem({ kind: 'network' }, create)).toEqual({
      banner: 'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
      outcome: 'ask',
    })
  })

  const OTHERS: ApiFailure[] = [
    { kind: 'server-error', ...info },
    { kind: 'unavailable', ...info, retryAfterSeconds: 10, reason: undefined },
    { kind: 'forbidden', ...info, reason: undefined },
    { kind: 'unexpected', status: 415, detail: undefined },
  ]

  it.each(OTHERS)('says one sentence of ours for any other refusal (%j)', (failure) => {
    expect(listFormProblem(failure, create)).toEqual({
      banner: 'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
      outcome: 'ask',
    })
  })

  it('says « enregistrée » where a list is changed', () => {
    expect(
      listFormProblem({ kind: 'server-error', ...info }, { ...create, mode: 'edit' }),
    ).toMatchObject({ banner: 'Ta liste n’a pas pu être enregistrée. Réessaie dans un instant.' })
  })
})
