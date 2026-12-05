import { useEffect, useEffectEvent } from 'react'

export interface StepKeys {
  /** While a dialog, a sheet or a photo is open the keys are theirs. */
  enabled: boolean
  /** « ← » and « ↑ ». */
  onPrevious: () => void
  /** « → »: what « Suivant » or « Terminer » does. */
  onNext: () => void
  /** « ↓ »: down the list of the steps, which stops at the last one. */
  onDown: () => void
  onQuit: () => void
}

/** The ingredients panel scrolls with « ↑ » and « ↓ »: they are its while the focus is in it. */
const inSidePanel = (target: EventTarget | null) =>
  target instanceof Element && target.closest('aside') !== null

/**
 * The keys of a desktop: the four arrows change step, « Échap » asks to quit. A key that something
 * else already used (a field, an open dialog closing on Escape) is left alone.
 */
export function useStepKeys({ enabled, onPrevious, onNext, onDown, onQuit }: StepKeys): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (!enabled || event.defaultPrevented) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      onQuit()
      return
    }
    const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown'
    if (vertical && inSidePanel(event.target)) return
    const moves = new Map([
      ['ArrowLeft', onPrevious],
      ['ArrowUp', onPrevious],
      ['ArrowRight', onNext],
      ['ArrowDown', onDown],
    ])
    const move = moves.get(event.key)
    if (move === undefined) return
    // The list must not also scroll by itself: it is brought to the step.
    event.preventDefault()
    move()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      handle(event)
    }
    document.addEventListener('keydown', listener)
    return () => {
      document.removeEventListener('keydown', listener)
    }
  }, [])
}
