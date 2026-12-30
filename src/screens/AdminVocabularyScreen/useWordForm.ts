import { useState } from 'react'
import { useSaveWord, type WordKind } from '../../api/vocabulary'
import { failureMessage } from '../../app/failureMessage'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'
import { sameNameIn, type Word } from './words'

interface WordFormOptions {
  kind: WordKind
  words: readonly Word[]
  /** The word being changed; absent for a new one. */
  word?: Word | undefined
  onDone: () => void
}

/** The fields of a word, new or changed. What was typed stays when it is refused: only « Réessayer » is left to press. */
export function useWordForm({ kind, words, word, onDone }: WordFormOptions) {
  const [name, setName] = useState(word?.name ?? '')
  const [abbreviation, setAbbreviation] = useState(word?.abbreviation ?? '')
  const [parentId, setParentId] = useState(word?.ancestors.at(-1)?.id ?? '')
  const [nameError, setNameError] = useState<string>()
  const [failure, setFailure] = useState<string>()
  const request = useSaveWord()
  const toasts = useToasts()

  function submit(): void {
    if (request.isPending) return
    const trimmed = name.trim()
    setFailure(undefined)
    if (trimmed === '') {
      setNameError(strings.nameMissing)
      return
    }
    request.mutate(
      {
        kind,
        id: word?.id,
        name: trimmed,
        parentCategoryId: parentId === '' ? undefined : parentId,
        abbreviation: abbreviation.trim() === '' ? undefined : abbreviation.trim(),
        hidden: word?.hidden,
      },
      {
        onSuccess: () => {
          logger.info('An administrator saved a word', { kind, created: word === undefined })
          toasts.success((word === undefined ? strings.added : strings.saved)(trimmed))
          onDone()
        },
        onError: (error) => {
          logger.warn('A word was refused', { kind, failure: error.failure.kind })
          if (error.failure.kind === 'not-found' && word !== undefined) {
            toasts.failure({ message: strings.gone(word.name) })
            onDone()
            return
          }
          // One name for all the levels: the only conflict there is.
          if (error.failure.kind === 'conflict')
            setNameError(strings.taken(sameNameIn(words, trimmed)))
          else setFailure(failureMessage(error.failure))
        },
      },
    )
  }

  return {
    kind,
    name,
    changeName: (next: string) => {
      setName(next)
      setNameError(undefined)
    },
    nameError,
    abbreviation,
    setAbbreviation,
    parentId,
    setParentId,
    /** Not itself, nor what is filed under it: the server refuses the circle. */
    parents: words.filter(
      ({ id, ancestors }) => id !== word?.id && !ancestors.some((above) => above.id === word?.id),
    ),
    failure,
    pending: request.isPending,
    submit,
  }
}

export type WordForm = ReturnType<typeof useWordForm>
