/**
 * The quantities chosen for a recipe, kept on this device only (`localStorage`), never on the
 * server or the account. Storage can be blocked (private mode, cleared data): the recipe then opens
 * as it is written, with nothing said on screen.
 */
import { z } from '../lib/zod'
import { logger } from '../lib/logger'
import { MAX_FACTOR, MIN_FACTOR, type QuantitySetting } from '../lib/quantityFactor'

const KEY_PREFIX = 'recettes.quantities.'

const keptSetting = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('count'), count: z.int().min(1) }),
  z.object({ kind: z.literal('ratio'), ratio: z.number().min(MIN_FACTOR).max(MAX_FACTOR) }),
])

const keyOf = (recipeId: string) => `${KEY_PREFIX}${recipeId}`

/** What was kept for the recipe, or nothing (nothing kept, storage blocked, or not a setting). */
export function readQuantitySetting(recipeId: string): QuantitySetting | undefined {
  try {
    const stored = window.localStorage.getItem(keyOf(recipeId))
    return stored === null ? undefined : keptSetting.safeParse(JSON.parse(stored)).data
  } catch {
    logger.warn('The quantities kept for a recipe could not be read', { recipeId })
    return undefined
  }
}

/** Keeps the setting for the recipe. The recipe as written leaves nothing behind. */
export function rememberQuantitySetting(recipeId: string, setting: QuantitySetting): void {
  try {
    if (setting.kind === 'original') window.localStorage.removeItem(keyOf(recipeId))
    else window.localStorage.setItem(keyOf(recipeId), JSON.stringify(setting))
  } catch {
    logger.warn('The quantities of a recipe could not be kept', { recipeId })
  }
}
