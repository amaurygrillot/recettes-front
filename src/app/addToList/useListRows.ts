import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { requestFailureOf, type ApiFailure } from '../../api/failure'
import {
  dropListRow,
  isListGone,
  markListFull,
  rereadLists,
  useRecipeListToggle,
  type ListEntry,
  type RecipeList,
} from '../../api/lists'
import { logger } from '../../lib/logger'
import { failureMessage } from '../failureMessage'
import { strings } from './strings'

export interface ListRowsOptions {
  /** A change went through. */
  onChange: (entry: ListEntry, holds: boolean) => void
  /** A change did not go through, with what to say of it where no row shows which list it was. */
  onFailed: (words: string) => void
  /** A change was refused because the session had ended. */
  onRefused: () => void
  /** The recipe was deleted meanwhile. */
  onRecipeGone: () => void
}

/** What a change says when it goes through, and under its row when it does not. */
export interface ChangeWords {
  done: string
  failed: string
  /** What did not happen, naming the list: before the server's own sentence, where no row is there. */
  named: string
}

export interface SheetMessage {
  words: string
  tone: 'info' | 'success'
}

/**
 * The boxes of « Ajouter à une liste »: each change is sent at once, one at a time per row, with every way
 * it can fail (L14). A refusal by a lost session is remembered and not sent again; a list that is gone
 * leaves the rows; a full one says so.
 */
export function useListRows(
  recipeId: string,
  { onChange, onFailed, onRefused, onRecipeGone }: ListRowsOptions,
) {
  const queryClient = useQueryClient()
  const toggle = useRecipeListToggle(recipeId)
  const sending = useRef(new Set<string>())
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set())
  const [errors, setErrors] = useState<ReadonlyMap<string, string>>(new Map())
  /** What is said above the rows: a list that is gone, a list just made. */
  const [message, setMessage] = useState<SheetMessage | undefined>(undefined)
  const [announcement, setAnnouncement] = useState('')
  const [refused, setRefused] = useState(false)

  function track(listId: string, running: boolean) {
    if (running) sending.current.add(listId)
    else sending.current.delete(listId)
    setPending(new Set(sending.current))
  }

  function sayUnder(listId: string, error: string | undefined) {
    setErrors((current) => {
      const next = new Map(current)
      if (error === undefined) next.delete(listId)
      else next.set(listId, error)
      return next
    })
  }

  /** Under the row, and on its own, where it has to name the list itself. */
  function sayFailure(listId: string, underTheRow: string, onItsOwn = underTheRow) {
    sayUnder(listId, underTheRow)
    onFailed(onItsOwn)
  }

  /** What the server asks to wait is said with its own delay; the rest as L14 words it. */
  function sayRefusal(listId: string, failure: ApiFailure, words: ChangeWords) {
    if (failure.kind !== 'rate-limited' && failure.kind !== 'unavailable') {
      sayFailure(listId, words.failed)
      return
    }
    const wait = failureMessage(failure)
    sayFailure(listId, wait, `${words.named} ${wait}`)
  }

  /** Answers whether the change went through. */
  async function change(list: RecipeList, holds: boolean, words: ChangeWords): Promise<boolean> {
    if (sending.current.has(list.id)) return false
    const entry = { listId: list.id, recipeId }
    track(list.id, true)
    sayUnder(list.id, undefined)
    setMessage(undefined)
    setAnnouncement('')
    try {
      await toggle.mutateAsync({ listId: list.id, holds })
      onChange(entry, holds)
      setAnnouncement(words.done)
      return true
    } catch (error) {
      const failure = requestFailureOf(error)
      if (failure.kind === 'unauthorized') {
        // The session dialog takes over: this is not sent again.
        setRefused(true)
        onRefused()
        return false
      }
      logger.warn('A recipe could not be filed', { kind: failure.kind, holds })
      if (failure.kind === 'not-found') {
        // The list or the recipe: reading the list again tells which.
        if (await isListGone(queryClient, list.id)) {
          dropListRow(queryClient, entry)
          rereadLists(queryClient)
          setMessage({ words: strings.listGone(list.name), tone: 'info' })
          setAnnouncement(strings.listGone(list.name))
          onFailed(strings.listGone(list.name))
        } else onRecipeGone()
      } else if (failure.kind === 'conflict' && failure.reason === 'recipe-list-full') {
        markListFull(queryClient, entry)
        sayFailure(list.id, strings.listFull(list.name))
      } else {
        sayRefusal(list.id, failure, words)
      }
      return false
    } finally {
      track(list.id, false)
    }
  }

  return { pending, errors, message, setMessage, announcement, refused, change }
}
