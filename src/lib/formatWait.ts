const MINUTE = 60
const HOUR = 60 * MINUTE

/** A wait counted down in a button: « 38 s », « 4 min 38 s », « 2 h 05 min ». */
export function formatWait(seconds: number): string {
  if (seconds < MINUTE) return `${seconds} s`
  if (seconds < HOUR) return `${Math.floor(seconds / MINUTE)} min ${twoDigits(seconds % MINUTE)} s`
  return `${Math.floor(seconds / HOUR)} h ${twoDigits(Math.floor((seconds % HOUR) / MINUTE))} min`
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0')
}
