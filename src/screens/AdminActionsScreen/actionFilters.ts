import { useSearchParams } from 'react-router'
import type { AdminActionFilters } from '../../api/adminActions'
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
  const [params, setParams] = useSearchParams()
  const actorId = params.get(ACTOR) ?? ''
  const asked = params.get(PERIOD)
  const period = isPeriod(asked) ? asked : DEFAULT_PERIOD

  function change(name: string, value: string, byDefault: string): void {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === byDefault) next.delete(name)
        else next.set(name, value)
        return next
      },
      { replace: true },
    )
  }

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
      change(ACTOR, id, '')
    },
    choosePeriod: (next: JournalPeriod) => {
      change(PERIOD, next, DEFAULT_PERIOD)
    },
    clear: () => {
      setParams({}, { replace: true })
    },
  }
}
