import { describe, expect, it } from 'vitest'
import { stepAtLine } from './stepAtLine'

const card = (top: number, height: number) => ({ top, bottom: top + height })

describe('stepAtLine', () => {
  it('is the step whose card the line crosses', () => {
    expect(stepAtLine([card(0, 100), card(106, 100), card(212, 100)], 150)).toBe(2)
  })

  it('is the step nearest the line when the line falls between two cards', () => {
    expect(stepAtLine([card(0, 100), card(110, 100)], 103)).toBe(1)
    expect(stepAtLine([card(0, 100), card(110, 100)], 108)).toBe(2)
  })

  it('stays with a step taller than the list until the next one reaches the line', () => {
    expect(stepAtLine([card(-900, 1100), card(206, 80)], 200)).toBe(1)
    expect(stepAtLine([card(-950, 1100), card(156, 80)], 200)).toBe(2)
  })

  it('is nothing without a step', () => {
    expect(stepAtLine([], 200)).toBeUndefined()
  })
})
