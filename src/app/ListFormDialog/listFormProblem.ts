import type { ApiFailure } from '../../api/failure'
import type { RecipeList } from '../../api/lists'
import { normalizeText } from '../../lib/normalizeText'
import { strings } from './strings'

const { problems } = strings

/**
 * What the form says about a refusal, and where: under the name when it is the name's, in the banner when
 * it is about the action, and what the bar offers afterwards (`limit`: only « Fermer », `gone`: only
 * « Voir mes listes », otherwise the person tries again). The sentences are ours, never the server's.
 */
export interface ListFormProblem {
  field?: string | undefined
  banner?: string | undefined
  outcome: 'ask' | 'limit' | 'gone'
}

/** The name as the back end compares it: trimmed, spaces collapsed, without case or accents. */
export function comparableName(name: string): string {
  return normalizeText(name).trim().replace(/\s+/gu, ' ')
}

export interface ListFormProblemContext {
  mode: 'create' | 'edit'
  /** What was typed. */
  name: string
  /** The member's lists, when the page knows them: it lets the sentence name the list that has the name. */
  lists: readonly RecipeList[] | undefined
  /** The list being changed, which is not « another list » with its own name. */
  editedId: string | undefined
}

function unexpected(mode: 'create' | 'edit'): ListFormProblem {
  return {
    banner: mode === 'create' ? problems.unexpected : problems.unexpectedEdit,
    outcome: 'ask',
  }
}

export function listFormProblem(
  failure: ApiFailure,
  { mode, name, lists, editedId }: ListFormProblemContext,
): ListFormProblem {
  switch (failure.kind) {
    case 'invalid-request':
      return { field: problems.nameRefused, outcome: 'ask' }
    case 'conflict': {
      if (failure.reason === 'too-many-recipe-lists') {
        return { banner: problems.limit, outcome: 'limit' }
      }
      // A conflict the contract does not type is not guessed at.
      if (failure.reason !== 'recipe-list-name-taken') return unexpected(mode)
      const wanted = comparableName(name)
      const existing = lists?.find(
        (list) => list.id !== editedId && comparableName(list.name) === wanted,
      )
      return {
        field:
          existing === undefined ? problems.nameTakenUnknown : problems.nameTaken(existing.name),
        outcome: 'ask',
      }
    }
    case 'not-found':
      return { banner: problems.gone, outcome: 'gone' }
    case 'network':
      return { banner: problems.network, outcome: 'ask' }
    default:
      return unexpected(mode)
  }
}
