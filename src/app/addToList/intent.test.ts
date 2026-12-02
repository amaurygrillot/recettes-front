import { describe, expect, it } from 'vitest'
import { intentOf, withIntent } from './intent'

describe('the wish to file a recipe, carried in an address', () => {
  it('names the recipe without losing what the page was showing', () => {
    expect(withIntent('/rechercher?q=tarte', 'r-1')).toBe('/rechercher?q=tarte&ranger=r-1')
  })

  it('is read back, and taken out of the address', () => {
    expect(intentOf('/rechercher?q=tarte&ranger=r-1')).toEqual({
      recipeId: 'r-1',
      path: '/rechercher?q=tarte',
    })
  })

  it.each(['/?ranger=', '/?ranger=..%2Fautre'])('takes no wish from %s', (path) => {
    expect(intentOf(path).recipeId).toBeUndefined()
  })

  it('leaves an address without a wish as it is', () => {
    expect(intentOf('/recettes/r-1')).toEqual({ recipeId: undefined, path: '/recettes/r-1' })
  })
})
