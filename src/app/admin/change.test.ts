import { expect, it } from 'vitest'
import { changeBy, changeInPercent } from './change'

it('says how much more or less, with an arrow', () => {
  expect(changeBy(2)).toEqual({ direction: 'up', words: '2 de plus' })
  expect(changeBy(-3)).toEqual({ direction: 'down', words: '3 de moins' })
  expect(changeBy(0)).toEqual({ direction: 'same', words: 'pareil qu’avant' })
})

it('says it in percent when there is something to take a share of', () => {
  expect(changeInPercent(118, 100).words).toBe('18\u00a0% de plus')
  expect(changeInPercent(50, 100)).toEqual({ direction: 'down', words: '50\u00a0% de moins' })
  expect(changeInPercent(12, 0).words).toBe('12 de plus')
  expect(changeInPercent(1001, 1000).words).toBe('1 de plus')
})
