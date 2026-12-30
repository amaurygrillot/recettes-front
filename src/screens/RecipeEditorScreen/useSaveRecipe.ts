import { useState } from 'react'
import { isTransient, type ApiFailure, type ApiRequestError } from '../../api/failure'
import { useCreateRecipe, useUpdateRecipe } from '../../api/recipes'
import { useCodeStep } from '../../app/codeEntry/useCodeStep'
import { failureMessage } from '../../app/failureMessage'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import type { EditorValues } from './editorModel'
import { createRequestFrom, updateRequestFrom } from './editorRequest'
import { strings } from './strings'

/**
 * Why the recipe cannot be saved at all, which is a page and not a message: the member may not
 * change it (`forbidden`, a 403) or it is not there any more (`gone`, a 404 on an update).
 */
export type Refusal = 'forbidden' | 'gone'

export interface SaveRecipe {
  save: (values: EditorValues) => void
  pending: boolean
  /** The id of the recipe once it is stored: the editor then leaves for it. */
  savedId: string | undefined
  refusal: Refusal | undefined
  /** An administrator with a second factor confirms a change to somebody else's recipe with a code. */
  code: {
    asking: boolean
    confirm: (code: string, refuse: (failure: ApiFailure) => void) => void
    cancel: () => void
  }
}

/**
 * Sends the recipe: creates it, or replaces what an existing one holds. A refusal that no
 * message could mend is a `refusal`; any other failure is a notification that stays until closed,
 * with « Réessayer » when sending the same thing again can work. The form is never emptied.
 */
export function useSaveRecipe(recipeId: string | undefined): SaveRecipe {
  const toasts = useToasts()
  const createRecipe = useCreateRecipe()
  const updateRecipe = useUpdateRecipe()
  const [savedId, setSavedId] = useState<string | undefined>()
  const [refusal, setRefusal] = useState<Refusal | undefined>()
  const codeStep = useCodeStep()
  // What waits for a code: the values as they were sent the first time.
  const [waiting, setWaiting] = useState<EditorValues | undefined>()

  function save(values: EditorValues, code?: string, refuse?: (failure: ApiFailure) => void): void {
    logger.info(recipeId === undefined ? 'Creating a recipe' : 'Updating a recipe', {
      withCode: code !== undefined,
    })

    const onSaved = (recipe: { id?: string }) => {
      logger.info('Recipe saved')
      toasts.success(strings.saved)
      setSavedId(recipe.id ?? recipeId)
    }
    const onFailed = ({ failure }: ApiRequestError) => {
      logger.warn('The recipe was not saved', { kind: failure.kind })
      if (codeStep.takes(failure, refuse)) {
        setWaiting(values)
        return
      }
      // The dialog of the app says that the session is over and brings the person back: nothing to add.
      if (failure.kind === 'unauthorized') return
      if (recipeId !== undefined && failure.kind === 'forbidden' && failure.reason === undefined) {
        setRefusal('forbidden')
      } else if (recipeId !== undefined && failure.kind === 'not-found') {
        setRefusal('gone')
      } else {
        toasts.failure({
          message: strings.saveFailure,
          detail: failureMessage(failure),
          retry: isTransient(failure)
            ? () => {
                save(values)
              }
            : undefined,
        })
      }
    }

    if (recipeId === undefined) {
      createRecipe.mutate(createRequestFrom(values), { onSuccess: onSaved, onError: onFailed })
    } else {
      updateRecipe.mutate(
        { id: recipeId, changes: updateRequestFrom(values), code },
        { onSuccess: onSaved, onError: onFailed },
      )
    }
  }

  return {
    save: (values) => {
      save(values)
    },
    pending: createRecipe.isPending || updateRecipe.isPending,
    savedId,
    refusal,
    code: {
      asking: codeStep.asking,
      confirm: (code, refuse) => {
        if (waiting !== undefined) save(waiting, code, refuse)
      },
      cancel: codeStep.close,
    },
  }
}
