import { useEffect, useState } from 'react'
import { clearCookingStep, readCookingStep, saveCookingStep } from '../../app/cookingProgress'
import { logger } from '../../lib/logger'

export interface CookingProgress {
  /** The step being cooked, counted from 1. */
  step: number
  /** The last step was passed: the screen of the end is shown. */
  finished: boolean
  /** Another step is the one being cooked (kept within the recipe's steps). */
  goTo: (step: number) => void
  /** The last step is done. */
  finish: () => void
}

/**
 * Where the cook is in the steps. It starts where this device remembers the cook was (never past
 * the last step: the recipe may have lost some since), and remembers each step reached from the
 * second one, so that the recipe page can offer « Reprendre à l'étape 3 ». The first step and the end are
 * not worth coming back to: they forget it.
 */
export function useCookingProgress(recipeId: string, stepCount: number): CookingProgress {
  const within = (target: number) => Math.min(Math.max(target, 1), stepCount)
  const [step, setStep] = useState(() => within(readCookingStep(recipeId) ?? 1))
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (finished || step === 1) clearCookingStep(recipeId)
    else saveCookingStep(recipeId, step)
  }, [recipeId, step, finished])

  return {
    step,
    finished,
    goTo: (target) => {
      setStep(within(target))
    },
    finish: () => {
      logger.info('A recipe was cooked to its last step')
      setFinished(true)
    },
  }
}
