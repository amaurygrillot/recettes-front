import type { ComparedPeriod, DailyComparison } from '../../api/statistics'
import type { ChartBar } from '../../components/BarChart/BarChart'
import { daysBefore } from '../../lib/calendarDays'
import { formatDays, formatMonth, formatMonthInitial } from '../../lib/formatDays'

export type DayGroupUnit = 'day' | 'week' | 'month'

const LONGEST_BY_DAY = 14
const LONGEST_BY_WEEK = 92

function unitFor(dayCount: number): DayGroupUnit {
  if (dayCount <= LONGEST_BY_DAY) return 'day'
  return dayCount <= LONGEST_BY_WEEK ? 'week' : 'month'
}

/** Whether a new group starts on this day. Weeks count back from the last day: it is the first one that may be short. */
function startsGroup(unit: DayGroupUnit, days: readonly string[], index: number): boolean {
  if (index === 0 || unit === 'day') return true
  if (unit === 'week') return (days.length - index) % 7 === 0
  return days[index]?.endsWith('-01') ?? false
}

function shortLabel(unit: DayGroupUnit, first: string, last: string): string {
  if (unit === 'month') return formatMonthInitial(first)
  const [from, to] = [first, last].map((day) => Number(day.slice(8)).toString())
  return first === last ? `${from}` : `${from}–${to}`
}

/**
 * The numbers of each day as the bars of a chart: by day up to two weeks, by week up to three months, by month beyond.
 * The days before `knownFrom` have no number: nobody counted then, or the recipe did not exist, and a 0 would lie.
 */
export function groupDays(
  { from, previousFrom }: ComparedPeriod,
  { daily, previousDaily }: DailyComparison,
  knownFrom?: string,
): { unit: DayGroupUnit; bars: ChartBar[] } {
  const days = daily.map((_, index) => daysBefore(from, -index))
  const unit = unitFor(days.length)
  const starts = days.flatMap((_, index) => (startsGroup(unit, days, index) ? [index] : []))

  const bars = starts.map((start, position): ChartBar => {
    const end = (starts[position + 1] ?? days.length) - 1
    const [first = from, last = from] = [days[start], days[end]]
    const sum = (counts: readonly number[], lastDay: string) =>
      knownFrom !== undefined && lastDay < knownFrom
        ? undefined
        : counts.slice(start, end + 1).reduce((total, count) => total + count, 0)
    return {
      key: first,
      short: shortLabel(unit, first, last),
      long: unit === 'month' ? formatMonth(first) : formatDays(first, last),
      value: sum(daily, last),
      previous: sum(previousDaily, daysBefore(previousFrom, -end)),
    }
  })
  return { unit, bars }
}
