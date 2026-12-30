import type { Registration } from '../../api/registrations'
import { calendarDaysBetween } from '../../lib/calendarDays'

/** From here on the pill is brick: the account is about to go by itself. */
const URGENT_DAYS = 3

export interface WaitingTime {
  daysAgo: number
  daysLeft: number
  urgent: boolean
}

/** Since when an account waits, and how long is left before the server deletes it. */
export function waitingTimeOf(
  { createdAt, purgedAt }: Pick<Registration, 'createdAt' | 'purgedAt'>,
  now: Date = new Date(),
): WaitingTime {
  const daysLeft = calendarDaysBetween(now, new Date(purgedAt))
  return {
    daysAgo: calendarDaysBetween(new Date(createdAt), now),
    daysLeft,
    urgent: daysLeft <= URGENT_DAYS,
  }
}

/** « Josette Morel », or nothing: both names are optional. */
export function fullNameOf({ firstname, lastname }: Registration): string {
  return [firstname, lastname].filter(Boolean).join(' ')
}
