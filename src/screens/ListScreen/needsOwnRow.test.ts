import { describe, expect, it } from 'vitest'
import { needsOwnRow } from './needsOwnRow'

describe('needsOwnRow', () => {
  it.each(['Noël', 'Repas légers', 'Recettes de mamie', 'Barbecue de l’été'])(
    'keeps « %s » between the way back and the menu',
    (name) => {
      expect(needsOwnRow(name, 'menu')).toBe(false)
    },
  )

  it.each(['Anniversaires', 'Classiques', 'Anti-gaspillage', 'a '.repeat(31)])(
    'moves « %s » under them: it would break inside a word, or run too long',
    (name) => {
      expect(needsOwnRow(name, 'menu')).toBe(true)
    },
  )

  it.each(['Noël', 'De la mer', 'Vite !'])('keeps « %s » beside a button with its word', (name) => {
    expect(needsOwnRow(name, 'button')).toBe(false)
  })

  it.each(['Repas', 'Les plats du soir'])(
    'moves « %s » under a button with its word, which leaves much less room',
    (name) => {
      expect(needsOwnRow(name, 'button')).toBe(true)
    },
  )
})
