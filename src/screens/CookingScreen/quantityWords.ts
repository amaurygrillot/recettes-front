import { formatTimes, formatYield } from '../../lib/formatYield'
import {
  factorOf,
  yieldCount,
  type BaseYield,
  type QuantitySetting,
} from '../../lib/quantityFactor'
import { strings } from './strings'

export interface QuantityWords {
  /** Beside « 3 sur 10 prêts »: for how many the amounts of the list are. */
  forWhom: string | undefined
  /** The note above the list, only when the amounts are adapted. */
  note: string | undefined
}

/** What the list of ingredients says about the amounts it shows. They are changed on the recipe page. */
export function quantityWords(
  baseYield: BaseYield | undefined,
  setting: QuantitySetting,
): QuantityWords {
  const adapted = setting.kind !== 'original'
  const times = formatTimes(factorOf(setting, baseYield?.count))
  if (baseYield === undefined) {
    return {
      forWhom: adapted ? times : undefined,
      note: adapted ? strings.quantities.byRatio(times) : undefined,
    }
  }
  const { count, exact } = yieldCount(setting, baseYield.count)
  const amount = formatYield(count, exact, baseYield.word)
  return {
    forWhom: strings.quantities.forWhom(amount),
    note: adapted ? strings.quantities.byYield(amount, times, baseYield.count) : undefined,
  }
}
