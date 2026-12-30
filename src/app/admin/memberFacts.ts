import type { Member } from '../../api/members'
import { useTwoFactorStatus } from '../../api/twoFactor'
import { calendarDaysBetween } from '../../lib/calendarDays'
import { formatDaysAgo } from '../../lib/formatDaysAgo'
import { formatShortDate } from '../../lib/formatShortDate'

/** Past this, a date says more than a number of days. */
const RECENT_DAYS = 30

/** « hier », « 12 nov. 2026 », or nothing: the server keeps the day only, since the administration exists. */
export function lastLoginOf(
  { lastLoginOn }: Pick<Member, 'lastLoginOn'>,
  now: Date = new Date(),
): string | undefined {
  if (lastLoginOn === null) return undefined
  // Read as a day of the reader's own calendar, not as midnight in London.
  const day = `${lastLoginOn}T00:00:00`
  const daysAgo = calendarDaysBetween(new Date(day), now)
  return daysAgo <= RECENT_DAYS ? formatDaysAgo(daysAgo) : formatShortDate(day)
}

/** Whether the server asks administrators for a second factor: its own account tells whoever administers. */
export function useCodeMandatory(): boolean {
  return useTwoFactorStatus().data?.mandatory ?? true
}
