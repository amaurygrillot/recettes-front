import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

type Cards = readonly { id: string }[]

/** The card that takes the place of one that left: the next that is still there, else the one before. */
function neighbourOf(gone: string, before: readonly string[], now: Cards): string | undefined {
  const at = before.indexOf(gone)
  const stays = (id: string) => now.some((card) => card.id === id)
  return before.slice(at + 1).find(stays) ?? before.slice(0, at).reverse().find(stays)
}

/** Whether nothing holds the focus any more: what had it has left the page. */
const focusIsLost = () =>
  document.activeElement === null || document.activeElement === document.body

/**
 * « Gérer la liste »: whether the list is being managed, and where the focus goes meanwhile. It is on
 * « Terminé » as the mode starts. Once a removed card has left the page, if the focus left with it, it goes
 * to the « Retirer » of the card that follows (the one before, « Terminé » when none is left). With
 * « Annuler » it waits on « Terminé » (the list's name outside the mode) and joins the card that comes back.
 * It returns to what started the mode when it is left, or to the list's name when the list is empty.
 */
export function useManageMode(
  titleRef: RefObject<HTMLElement | null>,
  hasRecipes: boolean,
  /** The cards on the page; nothing while they are not known. */
  shown: Cards | undefined,
) {
  const [asked, setAsked] = useState(false)
  // A list found empty, however that was learnt, ends the mode for good: a recipe coming back does not
  // bring it back by itself.
  if (asked && !hasRecipes) setAsked(false)
  const managing = asked && hasRecipes
  const wasManaging = useRef(false)
  const doneRef = useRef<HTMLButtonElement>(null)
  /** The control that starts the mode: « ⋯ », or « Gérer la liste » on a desktop. */
  const startRef = useRef<HTMLButtonElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const leaving = useRef(new Set<string>())
  const coming = useRef<string | undefined>(undefined)
  const before = useRef<readonly string[]>([])
  const returning = useRef<RefObject<HTMLElement | null> | undefined>(undefined)

  const focusCard = useCallback((target: HTMLButtonElement | null | undefined) => {
    target?.focus()
    // Focusing alone can leave it under the notification, or under what sticks at the top.
    target?.scrollIntoView({ block: 'nearest' })
  }, [])

  useEffect(() => {
    if (managing) doneRef.current?.focus()
  }, [managing])

  // After the page has been drawn without the mode.
  useEffect(() => {
    if (managing || returning.current === undefined) return
    returning.current.current?.focus()
    returning.current = undefined
  })

  // The mode that ended without being left may have taken the focus away with its buttons.
  useEffect(() => {
    if (wasManaging.current && !managing && focusIsLost()) titleRef.current?.focus()
    wasManaging.current = managing
  }, [managing, titleRef])

  useEffect(() => {
    if (shown === undefined) return
    const previous = before.current
    before.current = shown.map(({ id }) => id)
    const here = (id: string) => shown.some((card) => card.id === id)

    const arrived = coming.current
    if (arrived !== undefined && here(arrived)) {
      coming.current = undefined
      // Only if the focus is still waiting for it: moved elsewhere since, it stays there.
      if (focusIsLost() || document.activeElement === doneRef.current) {
        focusCard(buttons.current.get(arrived))
      }
      return
    }
    const gone = [...leaving.current].filter((id) => previous.includes(id) && !here(id))
    if (gone.length === 0) return
    gone.forEach((id) => leaving.current.delete(id))
    const last = gone.at(-1)
    if (last === undefined || !focusIsLost()) return
    const next = neighbourOf(last, previous, shown)
    focusCard((next === undefined ? undefined : buttons.current.get(next)) ?? doneRef.current)
  }, [shown, focusCard])

  const holdFocus = () => {
    // The page stays where it is being read.
    ;(doneRef.current ?? titleRef.current)?.focus({ preventScroll: true })
  }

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
    /** A card is being removed. */
    expectRemoval: (recipeId: string) => {
      leaving.current.add(recipeId)
    },
    /** The card stays after all: nothing follows it. Its button keeps clear of the notification to come. */
    forgetRemoval: (recipeId: string) => {
      leaving.current.delete(recipeId)
      const button = buttons.current.get(recipeId)
      if (button !== undefined && button === document.activeElement) focusCard(button)
    },
    // These are also called from a notification, which may outlive the render that made it: whether the
    // list is being managed is read from the page (« Terminé » and the « Retirer » buttons are on it).
    /** « Réessayer » takes its notification, and the focus, away: it goes to the card tried again. */
    focusRetried: (recipeId: string) => {
      const button = buttons.current.get(recipeId)
      if (button === undefined) holdFocus()
      else focusCard(button)
    },
    /** What had the focus is leaving the page (« Annuler », « Tout effacer »): it waits on a place to read from. */
    holdFocus,
    /** A card is coming back: the focus joins it, if the list is being managed. */
    expectReturn: (recipeId: string) => {
      if (doneRef.current !== null) coming.current = recipeId
    },
  }
}

export type ManageMode = ReturnType<typeof useManageMode>
