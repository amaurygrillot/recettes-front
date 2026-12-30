import { expect, it } from 'vitest'
import type { ComparedPeriod } from '../../api/statistics'
import { countDays, daysBefore } from '../../lib/calendarDays'
import { groupDays } from './dayGroups'

function periodOf(from: string, to: string): ComparedPeriod {
  const length = countDays(from, to)
  return { from, to, previousFrom: daysBefore(from, length), previousTo: daysBefore(from, 1) }
}
function onesAndTwos({ from, to }: ComparedPeriod) {
  const length = countDays(from, to)
  const [daily, previousDaily] = [1, 2].map((count) => Array.from({ length }, () => count))
  return {
    count: length,
    previousCount: 2 * length,
    daily: daily ?? [],
    previousDaily: previousDaily ?? [],
  }
}
function group(from: string, to: string, knownFrom?: string) {
  const period = periodOf(from, to)
  return groupDays(period, onesAndTwos(period), knownFrom)
}

it('has a bar a day over a week', () => {
  const { unit, bars } = group('2026-12-24', '2026-12-30')
  expect(unit).toBe('day')
  expect(bars.map(({ short }) => short)).toEqual(['24', '25', '26', '27', '28', '29', '30'])
  expect(bars[0]).toMatchObject({ long: '24 déc.', value: 1, previous: 2 })
})

it('has a bar a week over a month, the last ones whole', () => {
  const { unit, bars } = group('2026-12-01', '2026-12-30')
  expect(unit).toBe('week')
  expect(bars.map(({ short, value }) => [short, value])).toEqual([
    ['1–2', 2],
    ['3–9', 7],
    ['10–16', 7],
    ['17–23', 7],
    ['24–30', 7],
  ])
})

it('has a bar a month over a year, and loses no day', () => {
  const { unit, bars } = group('2026-01-01', '2026-12-30')
  expect(unit).toBe('month')
  expect(bars.map(({ short }) => short).join('')).toBe('JFMAMJJASOND')
  expect(bars[1]).toMatchObject({ long: 'févr. 2026', value: 28 })
  expect(bars.reduce((sum, { value = 0 }) => sum + value, 0)).toBe(364)
})

it('has no number for what nobody counted: a gap is not a 0', () => {
  const { bars } = group('2026-12-01', '2026-12-30', '2026-12-12')
  expect(bars.map(({ value }) => value)).toEqual([undefined, undefined, 7, 7, 7])
  expect(bars.every(({ previous }) => previous === undefined)).toBe(true)
})
