import { afterEach, describe, expect, it, vi } from 'vitest'
import { ORIGINAL } from '../lib/quantityFactor'
import { logger } from '../lib/logger'
import { readQuantitySetting, rememberQuantitySetting } from './quantityMemory'

function blockStorage() {
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked)
}

describe('quantity memory', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it.each([
    { kind: 'count', count: 6 },
    { kind: 'ratio', ratio: 1.25 },
  ] as const)('keeps what was chosen for a recipe: %o', (setting) => {
    rememberQuantitySetting('r-1', setting)

    expect(readQuantitySetting('r-1')).toEqual(setting)
  })

  it('keeps each recipe apart', () => {
    rememberQuantitySetting('r-1', { kind: 'count', count: 6 })
    rememberQuantitySetting('r-2', { kind: 'ratio', ratio: 2 })

    expect(readQuantitySetting('r-1')).toEqual({ kind: 'count', count: 6 })
    expect(readQuantitySetting('r-2')).toEqual({ kind: 'ratio', ratio: 2 })
    expect(readQuantitySetting('r-3')).toBeUndefined()
  })

  it('stays on this device, under a key of its own', () => {
    rememberQuantitySetting('r-1', { kind: 'count', count: 6 })

    expect(window.localStorage.getItem('recettes.quantities.r-1')).not.toBeNull()
    expect(window.sessionStorage).toHaveLength(0)
  })

  it('forgets a recipe brought back to the way it is written', () => {
    rememberQuantitySetting('r-1', { kind: 'count', count: 6 })

    rememberQuantitySetting('r-1', ORIGINAL)

    expect(window.localStorage).toHaveLength(0)
    expect(readQuantitySetting('r-1')).toBeUndefined()
  })

  it.each([
    'abc',
    '',
    'null',
    '6',
    '{"kind":"original"}',
    '{"kind":"count"}',
    '{"kind":"count","count":0}',
    '{"kind":"count","count":2.5}',
    '{"kind":"count","count":"6"}',
    '{"kind":"ratio","ratio":0.1}',
    '{"kind":"ratio","ratio":25}',
    '{"kind":"other","ratio":2}',
  ])('reads « %s » as nothing kept', (stored) => {
    window.localStorage.setItem('recettes.quantities.r-1', stored)

    expect(readQuantitySetting('r-1')).toBeUndefined()
  })

  it('does not break when storage is blocked, and says so in the log only', () => {
    const warn = vi.spyOn(logger, 'warn')
    blockStorage()

    expect(readQuantitySetting('r-1')).toBeUndefined()
    expect(() => {
      rememberQuantitySetting('r-1', { kind: 'count', count: 6 })
      rememberQuantitySetting('r-1', ORIGINAL)
    }).not.toThrow()
    expect(warn).toHaveBeenCalledTimes(3)
  })
})
