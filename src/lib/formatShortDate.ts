const short = new Intl.DateTimeFormat('fr', { dateStyle: 'medium' })

/** A date in a tight place: « 29 déc. 2026 ». Text that is not a date gives `undefined`. */
export function formatShortDate(isoDate: string): string | undefined {
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? undefined : short.format(date)
}
