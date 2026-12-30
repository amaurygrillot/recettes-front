import type { Change } from '../../components/ChangeMark/ChangeMark'
import { formatNumber } from '../../lib/formatNumber'
import { strings } from './strings'

const { change: words } = strings

/** « 2 de plus », « 3 de moins », « pareil qu’avant ». */
export function changeBy(difference: number): Change {
  if (difference === 0) return { direction: 'same', words: words.same }
  const amount = formatNumber(Math.abs(difference))
  return difference > 0
    ? { direction: 'up', words: words.more(amount) }
    : { direction: 'down', words: words.less(amount) }
}

/** « 18 % de plus »; as a number when there is nothing to take a share of, or when it is under one percent. */
export function changeInPercent(count: number, previous: number): Change {
  const difference = count - previous
  const percent = previous === 0 ? 0 : Math.round((100 * Math.abs(difference)) / previous)
  if (percent === 0) return changeBy(difference)
  const amount = `${formatNumber(percent)}\u00a0%`
  return difference > 0
    ? { direction: 'up', words: words.more(amount) }
    : { direction: 'down', words: words.less(amount) }
}
