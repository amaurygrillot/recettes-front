import type { AdminAction } from '../../api/adminActions'
import { calendarDaysBetween } from '../../lib/calendarDays'
import { formatShortDate } from '../../lib/formatShortDate'
import { sentences, strings } from './strings'

export interface JournalLine {
  id: string
  sentence: string
  /** « 11:20 » */
  time: string
  /** « Aujourd’hui », « Hier », « 28 déc. 2026 » */
  day: string
  actor: string
  outcome: AdminAction['outcome']
}

const time = new Intl.DateTimeFormat('fr', { hour: '2-digit', minute: '2-digit' })

function dayOf(date: Date, now: Date): string {
  const daysAgo = calendarDaysBetween(date, now)
  if (daysAgo <= 0) return strings.today
  if (daysAgo === 1) return strings.yesterday
  return formatShortDate(date.toISOString()) ?? ''
}

/** An action as it is read: `readerId` is who reads, called « toi ». */
export function toJournalLine(
  action: AdminAction,
  readerId: string | undefined,
  now: Date = new Date(),
): JournalLine {
  const date = new Date(action.occurredAt)
  return {
    id: action.id,
    sentence: sentences[action.type](action.targetLabel),
    time: time.format(date),
    day: dayOf(date, now),
    actor:
      action.actorId === readerId ? strings.you : (action.actorUsername ?? strings.deletedAccount),
    outcome: action.outcome,
  }
}

/** The lines under their day, in the order they came. */
export function byDay(lines: readonly JournalLine[]): { day: string; lines: JournalLine[] }[] {
  const days = new Map<string, JournalLine[]>()
  for (const line of lines) days.set(line.day, [...(days.get(line.day) ?? []), line])
  return [...days].map(([day, dayLines]) => ({ day, lines: dayLines }))
}
