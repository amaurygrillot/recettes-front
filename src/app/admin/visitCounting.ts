import type { ComparedPeriod, VisitCounting, VisitedRecipe } from '../../api/statistics'
import { toParisDay } from '../../lib/calendarDays'
import { formatDay } from '../../lib/formatDays'
import { strings } from './strings'

/** The site does not count its visits and never did: there is nothing to show, not even a 0. */
export function neverCounted({ enabled, since }: VisitCounting): boolean {
  return !enabled && !since
}

/** Whether both periods were counted, the one before from its first day: only then does « 18 % de plus » mean something. */
export function isComparable(
  { enabled, since }: VisitCounting,
  { previousFrom }: ComparedPeriod,
): boolean {
  return enabled && Boolean(since) && since !== undefined && since <= previousFrom
}

/** The same for one recipe, which also has to have existed all that time. */
export function isRecipeComparable(
  { createdAt }: Pick<VisitedRecipe, 'createdAt'>,
  counting: VisitCounting,
  period: ComparedPeriod,
): boolean {
  return isComparable(counting, period) && toParisDay(new Date(createdAt)) <= period.previousFrom
}

/** What to know to read the numbers of these visits: when the count started, or that it stopped. */
export function countingNote(
  { enabled, since }: VisitCounting,
  { previousFrom }: ComparedPeriod,
): string | undefined {
  if (!enabled) return strings.visits.stopped
  return since && since > previousFrom ? strings.visits.since(formatDay(since)) : undefined
}
