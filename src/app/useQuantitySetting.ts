import { useEffect, useState } from 'react'
import { logger } from '../lib/logger'
import { applicableSetting, factorOf, ORIGINAL, type QuantitySetting } from '../lib/quantityFactor'
import { readQuantitySetting, rememberQuantitySetting } from './quantityMemory'

export interface RecipeQuantities {
  /** The setting as it applies to the recipe now. */
  setting: QuantitySetting
  /** What the amounts are multiplied by. */
  factor: number
  /** The recipe is still adapted by a setting that comes from an earlier visit. */
  restored: boolean
  /** Applies a setting and keeps it; `ORIGINAL` brings the recipe back and forgets it. */
  choose: (setting: QuantitySetting) => void
}

/**
 * The recipes whose quantities were chosen since the page was loaded: coming back to one of them
 * (from the step-by-step mode) is no new visit.
 */
const chosenSinceLoad = new Set<string>()

interface Visit {
  recipeId: string
  setting: QuantitySetting
  restored: boolean
  /** A kept setting stopped applying to the recipe and was let go. */
  dropped: boolean
}

function openVisit(recipeId: string): Visit {
  const kept = readQuantitySetting(recipeId)
  const restored = kept !== undefined && !chosenSinceLoad.has(recipeId)
  return { recipeId, setting: kept ?? ORIGINAL, restored, dropped: false }
}

/** The visit held against the recipe as it is now: what no longer applies is let go for good. */
function heldAgainst(visit: Visit, baseCount: number | undefined): Visit {
  const lost =
    visit.setting.kind !== 'original' &&
    applicableSetting(visit.setting, baseCount).kind === 'original'
  return lost ? { ...visit, setting: ORIGINAL, restored: false, dropped: true } : visit
}

/**
 * The quantities of a recipe, as chosen on this device: the recipe page and the step-by-step mode
 * read the same setting. Call it once the recipe is loaded: a yield kept for a recipe that has no
 * `baseCount` (any more) is dropped.
 */
export function useQuantitySetting(
  recipeId: string,
  baseCount: number | undefined,
): RecipeQuantities {
  const [visit, setVisit] = useState(() => openVisit(recipeId))
  // The router keeps the page from one recipe to the next, and the author may change the base
  // yield: both are settled while rendering, before anything stale is shown.
  const current = heldAgainst(visit.recipeId === recipeId ? visit : openVisit(recipeId), baseCount)
  if (current !== visit) setVisit(current)

  const setting = applicableSetting(current.setting, baseCount)
  const { restored, dropped } = current

  useEffect(() => {
    if (!dropped) return
    rememberQuantitySetting(recipeId, ORIGINAL)
    logger.info('Quantity setting dropped: it no longer applies to the recipe', { recipeId })
  }, [dropped, recipeId])

  useEffect(() => {
    if (restored) logger.info('Quantity setting restored', { recipeId })
  }, [restored, recipeId])

  function choose(next: QuantitySetting) {
    chosenSinceLoad.add(recipeId)
    // The note of a kept setting stays while the recipe stays adapted: taking it away at the first
    // touch would move the controls under the finger.
    const stillRestored = current.restored && next.kind !== 'original'
    setVisit({ recipeId, setting: next, restored: stillRestored, dropped: false })
    rememberQuantitySetting(recipeId, next)
    if (next.kind !== 'original') {
      logger.debug('Quantity setting changed', { recipeId, kind: next.kind })
    } else if (current.setting.kind !== 'original') {
      logger.info('Quantity setting cleared', { recipeId })
    }
  }

  return { setting, factor: factorOf(setting, baseCount), restored, choose }
}
