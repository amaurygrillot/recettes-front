import { describe, expect, it } from 'vitest'
import { formatWait } from './formatWait'

describe('formatWait', () => {
  it.each([
    [1, '1 s'],
    [59, '59 s'],
    [60, '1 min 00 s'],
    [278, '4 min 38 s'],
    [3600, '1 h 00 min'],
    [7530, '2 h 05 min'],
  ])('writes %i seconds as « %s »', (seconds, written) => {
    expect(formatWait(seconds)).toBe(written)
  })
})
