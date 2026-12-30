import { useSearchParams } from 'react-router'
import type { AdminActionFilters } from '../../api/adminActions'
import { useParamChange } from '../../app/admin/useParamChange'
import { daysBefore, toParisDay } from '../../lib/calendarDays'

/** How many days each choice goes back, today included. The journal keeps a year. */
const PERIOD_DAYS = { week: 7, month: 30, quarter: 91, year: 366 } as const
export type JournalPeriod = keyof typeof PERIOD_DAYS

const DEFAULT_PERIOD: JournalPeriod = 'month'
const ACTOR = 'qui'
const PERIOD = 'periode'

function isPeriod(value: string | null): value is JournalPeriod {
  return value !== null && Object.hasOwn(PERIOD_DAYS, value)
}

/** What the journal is narrowed to, kept in the address: coming back to the page finds it again. */
export function useActionFilters() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const actorId = params.get(ACTOR) ?? ''
  const asked = params.get(PERIOD)
  const period = isPeriod(asked) ? asked : DEFAULT_PERIOD

  const filters: AdminActionFilters = {
    from: daysBefore(toParisDay(new Date()), PERIOD_DAYS[period] - 1),
    ...(actorId !== '' && { actorId }),
  }

  return {
    filters,
    actorId,
    period,
    narrowed: actorId !== '' || period !== DEFAULT_PERIOD,
    chooseActor: (id: string) => {
      change({ [ACTOR]: id === '' ? undefined : id })
    },
    choosePeriod: (next: JournalPeriod) => {
      change({ [PERIOD]: next === DEFAULT_PERIOD ? undefined : next })
    },
    clear: () => {
      change({ [ACTOR]: undefined, [PERIOD]: undefined })
    },
  }
}
