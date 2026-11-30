import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

interface Removal {
  removed: string
  /** The card that takes its place: the next one, or the previous one when it was the last. */
  next: string | undefined
}

/**
 * « Gérer la liste »: whether the list is being managed, and where the focus goes meanwhile. It is on
 * « Terminé » as the mode starts; once a removed card has left the page, on the « Retirer » of the card
 * that follows it (the one before, « Terminé » when none is left); back on what started the mode when it
 * is left, or on the list's name when it ends because the list is empty.
 */
export function useManageMode(
  titleRef: RefObject<HTMLElement | null>,
  hasRecipes: boolean,
  /** The cards on the page; nothing while they are not known. */
  shown: readonly { id: string }[] | undefined,
) {
  const [asked, setAsked] = useState(false)
  const managing = asked && hasRecipes
  const doneRef = useRef<HTMLButtonElement>(null)
  /** The control that starts the mode: « ⋯ », or « Gérer la liste » on a desktop. */
  const startRef = useRef<HTMLButtonElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const awaited = useRef<Removal | undefined>(undefined)
  const returning = useRef<RefObject<HTMLElement | null> | undefined>(undefined)

  useEffect(() => {
    if (managing) doneRef.current?.focus()
  }, [managing])

  // After the page has been drawn without the mode, or without the removed card.
  useEffect(() => {
    if (managing || returning.current === undefined) return
    returning.current.current?.focus()
    returning.current = undefined
  })

  useEffect(() => {
    const removal = awaited.current
    if (removal === undefined || shown === undefined) return
    if (shown.some(({ id }) => id === removal.removed)) return
    awaited.current = undefined
    const next = removal.next === undefined ? undefined : buttons.current.get(removal.next)
    const target = next ?? doneRef.current
    target?.focus()
    // Focusing alone leaves it under the notification that has just appeared.
    target?.scrollIntoView({ block: 'nearest' })
  }, [shown])

  /** The « Retirer » button of a card. */
  const register = useCallback(
    (recipeId: string) => (button: HTMLButtonElement | null) => {
      if (button === null) return undefined
      buttons.current.set(recipeId, button)
      return () => {
        buttons.current.delete(recipeId)
      }
    },
    [],
  )

  return {
    managing,
    doneRef,
    startRef,
    register,
    start: () => {
      setAsked(true)
    },
    leave: () => {
      returning.current = startRef
      setAsked(false)
    },
    /** The last recipe has been removed: the mode ends, on the list's name. */
    end: () => {
      returning.current = titleRef
      setAsked(false)
    },
    /** The card stays after all: nothing follows it. */
    forgetRemoval: (recipeId: string) => {
      if (awaited.current?.removed === recipeId) awaited.current = undefined
    },
    /** A card is being removed from those shown: remembers which one follows it. */
    expectRemoval: (recipeId: string) => {
      const at = shown?.findIndex(({ id }) => id === recipeId) ?? -1
      if (shown === undefined || at < 0) return
      awaited.current = { removed: recipeId, next: (shown[at + 1] ?? shown[at - 1])?.id }
    },
  }
}

export type ManageMode = ReturnType<typeof useManageMode>
