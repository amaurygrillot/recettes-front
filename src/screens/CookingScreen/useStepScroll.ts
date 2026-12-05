import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { REDUCED_MOTION_QUERY } from '../../lib/breakpoints'
import { useDebouncedCallback } from '../../lib/useDebouncedCallback'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { stepAtLine } from './stepAtLine'

/** The list has stopped when it has not moved for this long. */
const SETTLE_MS = 150

/** The cards of the steps: no rich text can carry the attribute, since sanitising removes them all. */
const cardsOf = (list: HTMLElement) => list.querySelectorAll<HTMLElement>('[data-step]')

function stepInMiddle(list: HTMLElement): number | undefined {
  const { top, height } = list.getBoundingClientRect()
  const cards = Array.from(cardsOf(list), (card) => card.getBoundingClientRect())
  return stepAtLine(cards, top + height / 2)
}

export interface StepScrollOptions {
  /** The step in focus, counted from 1. */
  step: number
  /** The list was scrolled by hand and this step is in the middle now. */
  onReach: (step: number) => void
  /** The cook moved the list themself. */
  onHandScroll: () => void
}

/**
 * Calls `onChange` each time the element takes another width, which wraps its text otherwise.
 * Returns what stops watching.
 */
function watchWidth(element: HTMLElement, onChange: () => void): () => void {
  let width = element.offsetWidth
  const observer = new ResizeObserver(() => {
    if (element.offsetWidth === width) return
    width = element.offsetWidth
    onChange()
  })
  observer.observe(element)
  return () => {
    observer.disconnect()
  }
}

/**
 * The list that follows the thread. Scrolling it gives the focus to the step in its middle (the snapping
 * itself is the browser's); a step chosen otherwise is brought to the middle, or to the top when it is
 * taller than the list. `announced` is the step the list stopped on, which is the one to say aloud.
 */
export function useStepScroll({ step, onReach, onHandScroll }: StepScrollOptions) {
  const list = useRef<HTMLElement>(null)
  // Where the list is being brought: until it stops, what passes by the middle is not the cook's choice.
  const heading = useRef<number | undefined>(undefined)
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY)
  const [announced, setAnnounced] = useState(step)
  const settle = useDebouncedCallback((reached: number) => {
    heading.current = undefined
    setAnnounced(reached)
  }, SETTLE_MS)

  function bring(target: number, behavior: ScrollBehavior): void {
    const container = list.current
    if (container === null) return
    const card = cardsOf(container)[target - 1]
    if (card === undefined) return
    heading.current = target
    const block = card.offsetHeight > container.clientHeight ? 'start' : 'center'
    card.scrollIntoView({ block, behavior })
    settle.schedule(target)
  }

  function onScroll(): void {
    if (heading.current !== undefined) {
      settle.schedule(heading.current)
      return
    }
    const reached = list.current === null ? undefined : stepInMiddle(list.current)
    if (reached === undefined) return
    if (reached !== step) onReach(reached)
    settle.schedule(reached)
  }

  // On a card that is left, « Entrée » would go back to it: a keyboard standing in the list goes along.
  function takeKeyboard(target: number): void {
    const container = list.current
    if (container?.contains(document.activeElement) !== true) return
    const button = cardsOf(container)[target - 1]?.querySelector<HTMLElement>('[data-select]')
    button?.focus({ preventScroll: true })
  }

  // The hand takes over: wherever the list was going, it follows the hand now.
  function release(): void {
    heading.current = undefined
  }

  // The step left the last time is in the middle before anything is painted.
  const openOnStep = useEffectEvent(() => {
    bring(step, 'instant')
  })
  useLayoutEffect(() => {
    openOnStep()
  }, [])

  // A turned screen, or the ingredients panel of a tablet, gives the cards another width. The browser's own
  // snapping may then leave a long step started above the list: the step in focus is put back in place.
  const putBack = useEffectEvent(() => {
    bring(step, 'instant')
  })
  useEffect(() => {
    const card = list.current === null ? undefined : cardsOf(list.current)[0]
    return card === undefined
      ? undefined
      : watchWidth(card, () => {
          putBack()
        })
  }, [])

  return {
    list,
    announced,
    bringToMiddle: (target: number) => {
      bring(target, reducedMotion ? 'instant' : 'smooth')
      takeKeyboard(target)
    },
    handlers: {
      onScroll,
      onPointerDown: release,
      onTouchStart: release,
      onTouchMove: onHandScroll,
      onWheel: () => {
        release()
        onHandScroll()
      },
    },
  }
}

export type StepScrollHandlers = ReturnType<typeof useStepScroll>['handlers']
