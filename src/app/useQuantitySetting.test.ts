import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { logger } from '../lib/logger'
import { ORIGINAL } from '../lib/quantityFactor'
import { readQuantitySetting, rememberQuantitySetting } from './quantityMemory'
import { useQuantitySetting } from './useQuantitySetting'

interface Recipe {
  recipeId: string
  baseCount: number | undefined
}

// The hook remembers, for as long as the page is loaded, which recipes were set in it: every test
// has recipes of its own.
let tests = 0
let recipeId = ''
let otherId = ''

function open(recipe: Recipe = { recipeId, baseCount: 4 }) {
  return renderHook(
    ({ recipeId: shown, baseCount }: Recipe) => useQuantitySetting(shown, baseCount),
    { initialProps: recipe },
  )
}

function blockStorage() {
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked)
}

describe('useQuantitySetting', () => {
  beforeEach(() => {
    tests += 1
    recipeId = `r-${tests}`
    otherId = `other-${tests}`
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('opens a recipe as it is written when nothing was kept', () => {
    const { result } = open()

    expect(result.current).toMatchObject({ setting: ORIGINAL, factor: 1, restored: false })
  })

  it('applies a choice and keeps it for the recipe', () => {
    const { result } = open()

    act(() => {
      result.current.choose({ kind: 'count', count: 6 })
    })

    expect(result.current).toMatchObject({ factor: 1.5, restored: false })
    expect(readQuantitySetting(recipeId)).toEqual({ kind: 'count', count: 6 })
  })

  it('brings the choice back on the next visit, and says so', () => {
    rememberQuantitySetting(recipeId, { kind: 'count', count: 6 })

    const { result } = open()

    expect(result.current).toMatchObject({
      setting: { kind: 'count', count: 6 },
      factor: 1.5,
      restored: true,
    })
  })

  // Taking the note away at the first touch would move the controls under the finger.
  it('keeps saying it was kept while the cook adjusts it', () => {
    rememberQuantitySetting(recipeId, { kind: 'count', count: 6 })
    const { result } = open()

    act(() => {
      result.current.choose({ kind: 'ratio', ratio: 2 })
    })

    expect(result.current).toMatchObject({ factor: 2, restored: true })
  })

  it('forgets the recipe brought back to the way it is written', () => {
    rememberQuantitySetting(recipeId, { kind: 'ratio', ratio: 2 })
    const { result } = open()

    act(() => {
      result.current.choose(ORIGINAL)
    })

    expect(result.current).toMatchObject({ setting: ORIGINAL, factor: 1, restored: false })
    expect(readQuantitySetting(recipeId)).toBeUndefined()

    act(() => {
      result.current.choose({ kind: 'ratio', ratio: 3 })
    })

    expect(result.current.restored).toBe(false)
  })

  it('does not speak of a last visit when the page comes back to a recipe it has just set', () => {
    const first = open()
    act(() => {
      first.result.current.choose({ kind: 'count', count: 6 })
    })
    first.unmount()

    const { result } = open()

    expect(result.current).toMatchObject({ factor: 1.5, restored: false })
  })

  it('keeps a chosen yield when the author changes the base one, with a new factor', () => {
    rememberQuantitySetting(recipeId, { kind: 'count', count: 6 })
    const { result, rerender } = open()

    rerender({ recipeId, baseCount: 8 })

    expect(result.current).toMatchObject({
      setting: { kind: 'count', count: 6 },
      factor: 0.75,
      restored: true,
    })
    expect(readQuantitySetting(recipeId)).toEqual({ kind: 'count', count: 6 })
  })

  it.each([
    ['out of bounds for the new base', 100],
    ['left with no base yield', undefined],
    ['equal to the new base', 6],
  ])('drops a chosen yield %s', (_why, baseCount) => {
    const info = vi.spyOn(logger, 'info')
    rememberQuantitySetting(recipeId, { kind: 'count', count: 6 })

    const { result } = open({ recipeId, baseCount })

    expect(result.current).toMatchObject({ setting: ORIGINAL, factor: 1, restored: false })
    expect(readQuantitySetting(recipeId)).toBeUndefined()
    expect(info).toHaveBeenCalledWith(expect.stringContaining('dropped'), { recipeId })
  })

  it('does not bring a dropped yield back when the base changes again', () => {
    rememberQuantitySetting(recipeId, { kind: 'count', count: 8 })
    const { result, rerender } = open()

    rerender({ recipeId, baseCount: 8 })
    rerender({ recipeId, baseCount: 5 })

    expect(result.current).toMatchObject({ setting: ORIGINAL, factor: 1, restored: false })
    expect(readQuantitySetting(recipeId)).toBeUndefined()
  })

  it('keeps a ratio whatever becomes of the base yield', () => {
    rememberQuantitySetting(recipeId, { kind: 'ratio', ratio: 2 })

    const { result } = open({ recipeId, baseCount: undefined })

    expect(result.current).toMatchObject({ factor: 2, restored: true })
  })

  it('reads the other recipe when the page moves to one', () => {
    rememberQuantitySetting(otherId, { kind: 'ratio', ratio: 3 })
    const { result, rerender } = open()
    act(() => {
      result.current.choose({ kind: 'count', count: 6 })
    })

    rerender({ recipeId: otherId, baseCount: 4 })

    expect(result.current).toMatchObject({ factor: 3, restored: true })
    expect(readQuantitySetting(recipeId)).toEqual({ kind: 'count', count: 6 })
  })

  it('works for the visit, silently, without storage', () => {
    blockStorage()

    const { result } = open()
    expect(result.current).toMatchObject({ setting: ORIGINAL, restored: false })

    act(() => {
      result.current.choose({ kind: 'count', count: 8 })
    })

    expect(result.current).toMatchObject({ factor: 2, restored: false })
  })

  it('logs the key steps: a setting brought back, changed and cleared', () => {
    const info = vi.spyOn(logger, 'info')
    const debug = vi.spyOn(logger, 'debug')
    rememberQuantitySetting(recipeId, { kind: 'ratio', ratio: 2 })

    const { result } = open()
    expect(info).toHaveBeenCalledWith(expect.stringContaining('restored'), { recipeId })

    act(() => {
      result.current.choose({ kind: 'ratio', ratio: 3 })
    })
    expect(debug).toHaveBeenCalledWith(expect.stringContaining('changed'), {
      recipeId,
      kind: 'ratio',
    })

    act(() => {
      result.current.choose(ORIGINAL)
    })
    expect(info).toHaveBeenCalledWith(expect.stringContaining('cleared'), { recipeId })
  })

  // Typing « 1 » on the way to « 1,5 » chooses the recipe as written, which it already is.
  it('logs nothing as cleared when nothing was set', () => {
    const info = vi.spyOn(logger, 'info')
    const { result } = open()

    act(() => {
      result.current.choose(ORIGINAL)
    })

    expect(info).not.toHaveBeenCalled()
  })
})
