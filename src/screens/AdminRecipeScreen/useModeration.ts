import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import type { ApiFailure } from '../../api/failure'
import { useRecipeHiding } from '../../api/adminRecipes'
import { rereadAdministration } from '../../api/rereadAdministration'
import { rereadGoneRecipe, useDeleteRecipe } from '../../api/recipes'
import { readTwoFactorStatus } from '../../api/twoFactor'
import { useCodeStep } from '../../app/codeEntry/useCodeStep'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import type { RecipeView } from '../../app/recipeView'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'

/** Hiding, showing again (at once: both can be undone) and deleting (asked with the title and a code). */
export function useModeration({ id, title }: Pick<RecipeView, 'id' | 'title'>) {
  const [asking, setAsking] = useState(false)
  const hiding = useRecipeHiding()
  const deletion = useDeleteRecipe()
  const codeStep = useCodeStep()
  const toasts = useToasts()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  function fail(message: string, failure: ApiFailure): void {
    logger.warn('A moderation was refused', { kind: failure.kind })
    // Deleted meanwhile: the page says so once it is read again.
    if (failure.kind === 'not-found') {
      rereadAdministration(queryClient)
      rereadGoneRecipe(queryClient, id)
    }
    // The session dialog is already up.
    else if (failure.kind !== 'unauthorized') {
      toasts.failure({ message, detail: failureMessage(failure) })
    }
  }

  return {
    hiding: hiding.isPending,
    hide: (hidden: boolean) => {
      hiding.mutate(
        { id, hidden },
        {
          onSuccess: () => {
            logger.info('An administrator moderated a recipe', { hidden })
            toasts.success(hidden ? strings.hidden(title) : strings.shown(title))
          },
          onError: ({ failure }) => {
            fail(hidden ? strings.failed.hide : strings.failed.show, failure)
          },
        },
      )
    },
    deletion: {
      open: asking,
      pending: deletion.isPending,
      ask: () => {
        setAsking(true)
      },
      close: () => {
        setAsking(false)
      },
      confirm: (code: string | undefined, refuse: (failure: ApiFailure) => void) => {
        deletion.mutate(
          { id, code },
          {
            onSuccess: () => {
              logger.info('An administrator deleted a recipe')
              toasts.success(strings.deleted(title))
              void navigate(paths.adminRecipes)
            },
            onError: ({ failure }) => {
              if (failure.kind === 'forbidden' && failure.reason === 'two-factor-code-required') {
                // Protected meanwhile: the sheet says so, and shows the field once it knows.
                refuse(failure)
                void readTwoFactorStatus(queryClient).catch(() => undefined)
                return
              }
              if (codeStep.takes(failure, refuse)) return
              setAsking(false)
              fail(strings.failed.delete, failure)
            },
          },
        )
      },
    },
  }
}
