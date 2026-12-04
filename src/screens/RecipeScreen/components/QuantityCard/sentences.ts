import { formatDecimal } from '../../../../lib/formatDecimal'
import { formatTimes, formatYield } from '../../../../lib/formatYield'
import {
  factorOf,
  yieldCount,
  type BaseYield,
  type QuantitySetting,
} from '../../../../lib/quantityFactor'
import type { QuantityTab } from './QuantityTabs'
import { strings } from './strings'

/** The line of an adapted card: what the recipe was written for, or what the ratio comes to. */
export function summaryOf(
  recipeYield: BaseYield | undefined,
  setting: QuantitySetting,
  tab: QuantityTab,
): string {
  const times = formatTimes(factorOf(setting, recipeYield?.count))
  if (recipeYield === undefined) return strings.summary.withoutYield(times)
  if (tab === 'count') return strings.summary.byYield(recipeYield, times)
  const { count, exact } = yieldCount(setting, recipeYield.count)
  return strings.summary.byRatio(times, formatYield(count, exact, recipeYield.word))
}

/** What is said to a screen reader as the amounts change, after the way they were chosen. */
export function announcementOf(
  recipeYield: BaseYield | undefined,
  setting: QuantitySetting,
): string {
  if (setting.kind === 'original') return strings.announcement.original
  if (setting.kind === 'count' && recipeYield !== undefined) {
    return strings.announcement.forYield(formatYield(setting.count, true, recipeYield.word))
  }
  return strings.announcement.byRatio(formatDecimal(factorOf(setting, recipeYield?.count)))
}
