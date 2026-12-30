import { expect, it } from 'vitest'
import { chartTicks } from './chartScale'

it.each([
  [0, [0]],
  [1, [0, 1]],
  [3, [0, 1, 2, 3]],
  [12, [0, 5, 10]],
  [372, [0, 100, 200, 300]],
  [4100, [0, 2000, 4000]],
])('writes round whole numbers beside a chart that goes up to %i', (highest, ticks) => {
  expect(chartTicks(highest)).toEqual(ticks)
})
