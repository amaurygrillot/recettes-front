import { describe, expect, it } from 'vitest'
import { createHandoff } from './handoff'

describe('createHandoff', () => {
  it('keeps what was left until it is forgotten', () => {
    const handoff = createHandoff<string>()
    expect(handoff.peek()).toBeUndefined()

    handoff.leave('secret')
    expect(handoff.peek()).toBe('secret')
    expect(handoff.peek()).toBe('secret')
    handoff.forget()

    expect(handoff.peek()).toBeUndefined()
  })
})
