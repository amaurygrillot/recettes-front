import { expect, it } from 'vitest'
import { lastLoginOf } from './memberFacts'

it.each([
  [null, undefined],
  ['2026-12-30', 'aujourd’hui'],
  ['2026-12-29', 'hier'],
  ['2026-12-24', 'il y a 6 jours'],
  ['2026-10-01', '1 oct. 2026'],
])('says when somebody last came (%s)', (lastLoginOn, words) => {
  expect(lastLoginOf({ lastLoginOn }, new Date(2026, 11, 30, 8))).toBe(words)
})
