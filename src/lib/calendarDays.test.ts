import { describe, expect, it } from 'vitest'
import { calendarDaysBetween, daysBefore, toParisDay } from './calendarDays'

describe('calendarDaysBetween', () => {
  it.each([
    [new Date(2026, 11, 29, 9), new Date(2026, 11, 29, 23), 0],
    [new Date(2026, 11, 29, 23, 59), new Date(2026, 11, 30, 0, 1), 1],
    [new Date(2026, 11, 29), new Date(2026, 11, 1), -28],
    // Across the change to summer time, a day of 23 hours is a day.
    [new Date(2026, 2, 28, 12), new Date(2026, 2, 30, 12), 2],
  ])('counts the midnights', (from, to, expected) => {
    expect(calendarDaysBetween(from, to)).toBe(expected)
  })
})

describe('the days of the API', () => {
  it('is the day in Paris, whatever the hour is in London', () => {
    expect(toParisDay(new Date('2026-12-29T23:30:00Z'))).toBe('2026-12-30')
  })

  it('goes back across a month and a leap day', () => {
    expect(daysBefore('2028-03-01', 1)).toBe('2028-02-29')
    expect(daysBefore('2026-12-29', 29)).toBe('2026-11-30')
  })
})
