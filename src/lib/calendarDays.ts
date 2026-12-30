const DAY_MS = 86_400_000

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/**
 * How many midnights lie between two moments, for the reader (their time zone): 0 the same day, 1 from today to
 * tomorrow, negative when `to` comes before `from`.
 */
export function calendarDaysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)
}

const parisDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', dateStyle: 'short' })

/** The day it is in Paris, as the API takes it: « 2026-12-29 ». The server counts its days there. */
export function toParisDay(date: Date): string {
  return parisDay.format(date)
}

/** The day `count` days before this one (« 2026-12-29 »). */
export function daysBefore(day: string, count: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - count)
  return date.toISOString().slice(0, 10)
}
