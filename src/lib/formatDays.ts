import { dayToDate } from './calendarDays'

const inUtc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr', { ...options, timeZone: 'UTC' })
const dayAndMonth = inUtc({ day: 'numeric', month: 'short' })
const withYear = inUtc({ dateStyle: 'medium' })
const monthAndYear = inUtc({ month: 'short', year: 'numeric' })
const monthInitial = inUtc({ month: 'narrow' })

/** « 2026-12-29 » as « 29 déc. 2026 ». */
export const formatDay = (day: string) => withYear.format(dayToDate(day))

/** « 22–28 déc. », « 29 nov. – 5 déc. », or « 28 déc. » when both are the same day. */
export const formatDays = (from: string, to: string) =>
  dayAndMonth.formatRange(dayToDate(from), dayToDate(to))

/** « déc. 2026 ». */
export const formatMonth = (day: string) => monthAndYear.format(dayToDate(day))

/** « D » for December. */
export const formatMonthInitial = (day: string) => monthInitial.format(dayToDate(day))
