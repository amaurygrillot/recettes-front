import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useDeleteList, type RecipeList } from '../../api/lists'
import { FOCUS_TITLE_STATE } from '../../app/focusTitle'
import { paths } from '../../app/paths'
import { useToasts } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { strings } from './strings'

/**
 * Deleting a list: the dialog asks, then the request runs with the dialog still up (it cannot be sent
 * twice). On success the entry of the list in the history is replaced by « Mes listes » (« Retour » never
 * leads to a list that is gone), with a toast that names it and no « Annuler »: the deletion is final. A list
 * already gone elsewhere says so and leaves the same way; any other failure closes the dialog and offers to try again.
 */
export function useListDeletion(list: RecipeList) {
  const [asking, setAsking] = useState(false)
  const remove = useDeleteList()
  const navigate = useNavigate()
  const toasts = useToasts()
  // The failure notice stays until dealt with, but its « Réessayer » belongs to this page: it goes with it.
  const dismissFailure = useRef<() => void>(() => undefined)
  useEffect(
    () => () => {
      dismissFailure.current()
    },
    [],
  )

  function leave() {
    void navigate(paths.myLists, { replace: true, state: FOCUS_TITLE_STATE })
  }

  function confirm() {
    dismissFailure.current()
    remove.mutate(list.id, {
      onSuccess: () => {
        toasts.success(strings.deleted(list.name), { brief: true })
        leave()
      },
      onError: (error) => {
        const { kind } = error.failure
        logger.warn('A list could not be deleted', { kind })
        setAsking(false)
        // A refused token is the session dialog's business.
        if (kind === 'unauthorized') return
        if (kind === 'not-found') {
          toasts.info(strings.gone)
          leave()
        } else {
          dismissFailure.current = toasts.failure({
            message: strings.deletionFailed,
            retry: confirm,
          })
        }
      },
    })
  }

  return {
    asking,
    busy: remove.isPending,
    ask: () => {
      setAsking(true)
    },
    cancel: () => {
      setAsking(false)
    },
    confirm,
  }
}
