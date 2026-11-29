import { describe, expect, it } from 'vitest'
import { formatRecipeCount } from './formatRecipeCount'

describe('formatRecipeCount', () => {
  it.each([
    [0, 'Aucune recette'],
    [1, '1 recette'],
    [2, '2 recettes'],
    [12, '12 recettes'],
    [200, '200 recettes'],
  ])('writes %i as « %s »', (count, text) => {
    expect(formatRecipeCount(count)).toBe(text)
  })
})
