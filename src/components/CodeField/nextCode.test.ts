import { describe, expect, it } from 'vitest'
import { nextCode } from './nextCode'

describe('nextCode', () => {
  it.each([
    ['a digit typed', '48', '482', '482'],
    ['a digit erased', '482', '48', '48'],
    ['a letter typed', '48', '48a', '48'],
    ['a seventh digit', '482913', '4829137', '482913'],
    ['a code pasted with its space', '', '482 913', '482913'],
    ['a code pasted after a few digits', '12', '12482913', '482913'],
    ['a code the phone suggested over another', '12', '482913', '482913'],
  ])('keeps what is right of %s', (_what, current, raw, expected) => {
    expect(nextCode(current, raw, false)).toBe(expected)
  })

  it.each([
    ['a digit typed', '4829137', '7'],
    ['a digit erased', '48291', ''],
    ['another code pasted', '482913507112', '507112'],
  ])('starts again after a refused code: %s', (_what, raw, expected) => {
    expect(nextCode('482913', raw, true)).toBe(expected)
  })
})
