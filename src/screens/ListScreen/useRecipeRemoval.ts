import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiRequestError } from '../../api/failure'
import { listKeys } from '../../api/listKeys'
import {
  isListGone,
  useAddRecipeToList,
  useRemoveRecipeFromList,
  type RecipeList,
} from '../../api/lists'
import { getSession } from '../../api/session'
import { FOCUS_TITLE_STATE } from '../../app/focusTitle'
import { paths } from '../../app/paths'
import { useMember } from '../../app/useMember'
import { useToasts, type FailureNotice } from '../../app/useToasts'
import { logger } from '../../lib/logger'
import { keepRefusedChange, takeRefusedChange } from './removalNotice'
import { strings } from './strings'

const { manage } = strings

export interface RemovedRecipe {
  id: string
  title: string
}

/** What the page does as a removal goes: each time it is sent (a retry too), when it fails, when it is done. */
export interface RemovalSteps {
  onSending: (recipeId: string) => void
  onFailed: (recipeId: string) => void
  /** « Réessayer » was touched: the notification that held the focus is going. */
  onRetrying: (recipeId: string) => void
  /** The recipe has left the list; `remaining` recipes are in it. */
  onRemoved: (remaining: number) => void
  /** « Annuler » was touched: the notification that held the focus is gone. */
  onPuttingBack: () => void
  /** The recipe is in the list again. */
  onReturned: (recipeId: string) => void
}

/** The failure of a request of this page, or the error itself when it is not one. */
function failureOf(error: unknown) {
  if (error instanceof ApiRequestError) return error.failure
  throw error
}

/**
 * Taking recipes out of a list, one request per card, and putting the latest one back with « Annuler »,
 * with every way it can fail (L7, L8). The card leaves once the server has said so; the count that is left
 * is announced. A removal refused by a lost session is not sent again: the page says so when the member is
 * back. A list that is gone leads back to « Mes listes ».
 */
export function useRecipeRemoval(list: RecipeList, follow: RemovalSteps) {
  const queryClient = useQueryClient()
  const removal = useRemoveRecipeFromList()
  const addition = useAddRecipeToList()
  const navigate = useNavigate()
  const toasts = useToasts()
  const userId = useMember()?.userId
  const [removing, setRemoving] = useState<ReadonlySet<string>>(new Set())
  const [announcement, setAnnouncement] = useState('')
  const sending = useRef(new Set<string>())
  const onPage = useRef(true)
  // A failure stays on the screen, but its « Réessayer » belongs to this page: it goes with it.
  const dismissals = useRef<(() => void)[]>([])

  useEffect(() => {
    onPage.current = true
    const shown = dismissals.current
    return () => {
      onPage.current = false
      shown.splice(0).forEach((dismiss) => {
        dismiss()
      })
    }
  }, [])

  // Back after a session that ended on a removal, or on its « Annuler ».
  useEffect(() => {
    if (userId === undefined) return
    const refused = takeRefusedChange(userId, list.id)
    if (refused !== undefined) toasts.success(manage.resumed[refused])
  }, [userId, list.id, toasts])

  /** Whether the member who asked is still the one signed in: nothing of theirs is said to another. */
  function stillTheirs() {
    const session = getSession()
    return session.status === 'member' && session.userId === userId
  }

  function say(failure: FailureNotice) {
    if (!stillTheirs()) return
    // « Réessayer » belongs to this page: once it is left, only what happened is said.
    if (onPage.current) dismissals.current.push(toasts.failure(failure))
    else toasts.failure({ message: failure.message })
  }

  function leaveGoneList() {
    toasts.info(strings.gone)
    if (onPage.current) {
      void navigate(paths.myLists, { replace: true, state: FOCUS_TITLE_STATE })
    }
  }

  function track(recipeId: string, running: boolean) {
    if (running) sending.current.add(recipeId)
    else sending.current.delete(recipeId)
    setRemoving(new Set(sending.current))
  }

  async function putBack(recipe: RemovedRecipe): Promise<void> {
    logger.info('Putting a removed recipe back in its list')
    follow.onPuttingBack()
    try {
      await addition.mutateAsync({ listId: list.id, recipeId: recipe.id })
      setAnnouncement(manage.returned(recipe.title, list.name))
      follow.onReturned(recipe.id)
    } catch (error) {
      const failure = failureOf(error)
      if (failure.kind === 'unauthorized') {
        if (userId !== undefined) keepRefusedChange(userId, list.id, 'return')
        return
      }
      logger.warn('A removed recipe could not be put back', { kind: failure.kind })
      if (failure.kind === 'not-found') {
        // The list or the recipe: reading the list again tells which.
        if (await isListGone(queryClient, list.id)) leaveGoneList()
        else say({ message: manage.recipeGone(list.name) })
      } else if (failure.kind === 'conflict' && failure.reason === 'recipe-list-full') {
        say({ message: manage.full(list.name) })
      } else {
        say({ message: manage.undoFailed, retry: () => void putBack(recipe) })
      }
    }
  }

  async function remove(recipe: RemovedRecipe): Promise<void> {
    if (sending.current.has(recipe.id)) return
    track(recipe.id, true)
    setAnnouncement('')
    follow.onSending(recipe.id)
    try {
      await removal.mutateAsync({ listId: list.id, recipeId: recipe.id })
      // The cache has already lost the recipe: its count is what is left, several removals at once included.
      const remaining =
        queryClient.getQueryData<RecipeList>(listKeys.detail(list.id))?.recipeCount ??
        Math.max(0, list.recipeCount - 1)
      setAnnouncement(manage.removed(recipe.title, list.name, remaining))
      follow.onRemoved(remaining)
      if (!stillTheirs()) return
      toasts.success(manage.toast(list.name), {
        action: { label: manage.undo, run: () => void putBack(recipe) },
        brief: true,
        replaces: 'list-removal',
      })
    } catch (error) {
      follow.onFailed(recipe.id)
      const failure = failureOf(error)
      if (failure.kind === 'unauthorized') {
        // The session dialog takes over: this is not sent again.
        if (userId !== undefined) keepRefusedChange(userId, list.id, 'removal')
        return
      }
      logger.warn('A recipe could not be removed from a list', { kind: failure.kind })
      if (failure.kind === 'not-found') leaveGoneList()
      else {
        say({
          message: manage.removeFailed,
          retry: () => {
            follow.onRetrying(recipe.id)
            void remove(recipe)
          },
        })
      }
    } finally {
      track(recipe.id, false)
    }
  }

  return { removing, announcement, remove: (recipe: RemovedRecipe) => void remove(recipe) }
}
