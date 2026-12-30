import { expect, it } from 'vitest'
import { formatDaysAgo } from './formatDaysAgo'

it.each([
  [0, 'aujourd’hui'],
  [1, 'hier'],
  [9, 'il y a 9 jours'],
])('says %i days as « %s »', (days, words) => {
  expect(formatDaysAgo(days)).toBe(words)
})
