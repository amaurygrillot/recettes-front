import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { ApiFailure } from '../api/failure'
import { useDeleteRecipe } from '../api/recipes'
import { useCodeStep } from './codeEntry/useCodeStep'
import { failureMessage } from './failureMessage'
import { paths } from './paths'
import { logger } from '../lib/logger'

/**
 * Deleting a recipe: ask first, then delete, then leave the page that no longer has anything to
 * show. The question stays up while the request is on its way, so it cannot be sent twice. A recipe
 * that is already gone (404) counts as deleted; any other failure keeps the page and says why, with
 * a way to try again. Trying again never sends the same code: the server asks for a new one.
 */
export function useRecipeDeletion(recipeId: string) {
  const navigate = useNavigate()
  const deletion = useDeleteRecipe()
  const codeStep = useCodeStep()
  const [asking, setAsking] = useState(false)

  function leave(): void {
    void navigate(paths.home, { replace: true })
  }

  function send(code?: string, refuse?: (failure: ApiFailure) => void): void {
    logger.info('Deleting a recipe', { withCode: code !== undefined })
    deletion.mutate(
      { id: recipeId, code },
      {
        onSuccess: leave,
        onError: ({ failure }) => {
          setAsking(false)
          if (codeStep.takes(failure, refuse)) {
            // Said by the code sheet, not under it.
            deletion.reset()
          } else if (failure.kind === 'not-found') leave()
        },
      },
    )
  }

  return {
    /** The question (or the request it led to) is on the screen. */
    dialogOpen: !codeStep.asking && (asking || deletion.isPending),
    pending: deletion.isPending,
    ask: () => {
      deletion.reset()
      setAsking(true)
    },
    cancel: () => {
      setAsking(false)
    },
    confirm: () => {
      send()
    },
    /** An administrator with a second factor confirms somebody else's with a code. */
    code: { asking: codeStep.asking, confirm: send, cancel: codeStep.close },
    /** What went wrong, once the delete failed and the dialog is closed. */
    failure: deletion.error === null ? undefined : failureMessage(deletion.error.failure),
  }
}

export type RecipeDeletion = ReturnType<typeof useRecipeDeletion>
