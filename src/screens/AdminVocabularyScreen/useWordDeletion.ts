import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { referenceDataKeys } from '../../api/referenceData'
import { rereadAdministration } from '../../api/rereadAdministration'
import { useDeleteWord, type WordKind } from '../../api/vocabulary'
import { failureMessage } from '../../app/failureMessage'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'
import type { Word } from './words'

/** Why a word cannot go, when the page already knows it. */
function obstacle(kind: WordKind, { name, count, hasChildren }: Word): string | undefined {
  if (kind === 'units' && count > 0) return strings.unitInUse(name, count)
  if (kind === 'categories' && hasChildren) return strings.categoryInUse(name)
  return undefined
}

/** Asks before deleting; a word that has to stay says why, on its own line. */
export function useWordDeletion(kind: WordKind) {
  const [asked, setAsked] = useState<Word>()
  const [open, setOpen] = useState(false)
  const [blocked, setBlocked] = useState<{ id: string; reason: string }>()
  const request = useDeleteWord()
  const queryClient = useQueryClient()
  const toasts = useToasts()

  function reread(): void {
    void queryClient.invalidateQueries({ queryKey: referenceDataKeys[kind] })
    rereadAdministration(queryClient)
  }

  return {
    /** Kept while its sheet closes, so that the question does not empty itself on the way out. */
    asked,
    open,
    blocked,
    pending: request.isPending,
    error: request.error === null ? undefined : failureMessage(request.error.failure),
    ask: (word: Word) => {
      const reason = obstacle(kind, word)
      setBlocked(reason === undefined ? undefined : { id: word.id, reason })
      if (reason !== undefined) return
      request.reset()
      setAsked(word)
      setOpen(true)
    },
    close: () => {
      setOpen(false)
    },
    confirm: () => {
      if (asked === undefined) return
      const { id, name } = asked
      request.mutate(
        { kind, id },
        {
          onSuccess: () => {
            logger.info('An administrator deleted a word', { kind })
            setOpen(false)
            toasts.success(strings.deleted(name))
          },
          onError: ({ failure }) => {
            logger.warn('A word was not deleted', { kind, failure: failure.kind })
            // It changed meanwhile: what the page shows is read again, and says it.
            if (failure.kind === 'conflict') {
              setOpen(false)
              const reasons = {
                categories: strings.categoryInUse(name),
                tags: strings.inUse,
                units: strings.unitInUse(name, 1),
              }
              setBlocked({ id, reason: reasons[kind] })
              reread()
            } else if (failure.kind === 'not-found') {
              setOpen(false)
              toasts.failure({ message: strings.gone(name) })
              reread()
            }
          },
        },
      )
    },
  }
}
