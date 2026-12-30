import { useLocation, useSearchParams } from 'react-router'
import type { Period } from '../../api/statistics'
import { countDays, daysBefore, isDay, toParisDay } from '../../lib/calendarDays'
import { formatDays } from '../../lib/formatDays'
import { strings } from './strings'
import { useParamChange } from './useParamChange'

export type PeriodChoice = 'week' | 'month' | 'year' | 'custom'

/** The limit of the contract. */
const MAX_DAYS = 731
const DEFAULT_CHOICE = 'month'
const PERIOD = 'periode'
const FROM = 'du'
const TO = 'au'

/** Whole months: eleven and the current one, so that every bar but the last is a full one. */
function twelveMonthsUntil(today: string): string {
  const start = new Date(`${today.slice(0, 7)}-01T00:00:00Z`)
  start.setUTCMonth(start.getUTCMonth() - 11)
  return start.toISOString().slice(0, 10)
}

const FIRST_DAYS: Record<Exclude<PeriodChoice, 'custom'>, (today: string) => string> = {
  week: (today) => daysBefore(today, 6),
  month: (today) => daysBefore(today, 29),
  year: twelveMonthsUntil,
}

/** Why the server would refuse these dates, in words; `undefined` when it would not. */
export function periodProblem({ from, to }: Period, today: string): string | undefined {
  const { problems } = strings.period.dates
  if (!isDay(from) || !isDay(to)) return problems.missing
  if (to > today) return problems.future
  if (from > to) return problems.order
  return countDays(from, to) > MAX_DAYS ? problems.tooLong : undefined
}

/** The period it is compared with: just before, and as long. */
export function periodBefore({ from, to }: Period): Period {
  return { from: daysBefore(from, countDays(from, to)), to: daysBefore(from, 1) }
}

function isPreset(value: string | null): value is keyof typeof FIRST_DAYS {
  return value !== null && Object.hasOwn(FIRST_DAYS, value)
}

/**
 * The days the figures are about, kept in the address (« ?periode=year », « ?periode=custom&du=…&au=… »): it follows
 * from the dashboard to the visits of a recipe through `search`. Dates that make no sense are the usual 30 days.
 */
export function usePeriod() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const today = toParisDay(new Date())
  const asked = params.get(PERIOD)
  const dates = { from: params.get(FROM) ?? '', to: params.get(TO) ?? '' }
  const custom = asked === 'custom' && periodProblem(dates, today) === undefined
  const preset = isPreset(asked) ? asked : DEFAULT_CHOICE
  const period: Period = custom ? dates : { from: FIRST_DAYS[preset](today), to: today }
  const choice: PeriodChoice = custom ? 'custom' : preset

  return {
    period,
    choice,
    today,
    /** « 30 derniers jours » and « les 30 d’avant ». */
    words: custom
      ? { current: formatDays(period.from, period.to), previous: strings.period.before }
      : strings.period.legends[preset],
    choose: (next: Exclude<PeriodChoice, 'custom'>) => {
      change({
        [PERIOD]: next === DEFAULT_CHOICE ? undefined : next,
        [FROM]: undefined,
        [TO]: undefined,
      })
    },
    chooseDates: ({ from, to }: Period) => {
      change({ [PERIOD]: 'custom', [FROM]: from, [TO]: to })
    },
  }
}

export type PeriodState = ReturnType<typeof usePeriod>

/** What a link to another page of figures carries: the period alone, as the address has it. */
export function usePeriodSearch(): string {
  const params = new URLSearchParams(useLocation().search)
  const kept = [PERIOD, FROM, TO].flatMap((name): [string, string][] => {
    const value = params.get(name)
    return value === null ? [] : [[name, value]]
  })
  return kept.length === 0 ? '' : `?${new URLSearchParams(kept).toString()}`
}
