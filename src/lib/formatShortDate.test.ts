import { describe, expect, it } from 'vitest'
import { formatShortDate } from './formatShortDate'

describe('formatShortDate', () => {
  it('writes the month short', () => {
    expect(formatShortDate('2026-12-29T10:00:00Z')).toBe('29 déc. 2026')
  })

  it('gives nothing for a text that is not a date', () => {
    expect(formatShortDate('soon')).toBeUndefined()
  })
})
