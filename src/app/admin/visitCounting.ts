import type { ComparedPeriod, VisitCounting } from '../../api/statistics'
import { formatDay } from '../../lib/formatDays'
import { strings } from './strings'

/** The site does not count its visits and never did: there is nothing to show, not even a 0. */
export function neverCounted({ enabled, since }: VisitCounting): boolean {
  return !enabled && !since
}

/** Whether the period before was counted from its first day: only then does « 18 % de plus » mean something. */
export function isComparable({ since }: VisitCounting, { previousFrom }: ComparedPeriod): boolean {
  return Boolean(since) && since !== undefined && since <= previousFrom
}

/** What to know to read the numbers of these visits: when the count started, or that it stopped. */
export function countingNote(
  { enabled, since }: VisitCounting,
  { previousFrom }: ComparedPeriod,
): string | undefined {
  if (!enabled) return strings.visits.stopped
  return since && since > previousFrom ? strings.visits.since(formatDay(since)) : undefined
}
