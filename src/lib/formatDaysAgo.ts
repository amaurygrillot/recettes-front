/** « aujourd’hui », « hier », « il y a 9 jours »: a whole number of days (`calendarDaysBetween`). */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'aujourd’hui'
  return days === 1 ? 'hier' : `il y a ${days} jours`
}
