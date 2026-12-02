import { describe, expect, it } from 'vitest'
import { ownRowOf } from './ownRow'

describe('ownRowOf', () => {
  it.each(['Noël', 'Repas légers', 'À tester', 'Poisson'])(
    'keeps « %s » between the way back and the menu',
    (name) => {
      expect(ownRowOf(name, 'menu')).toBe('never')
    },
  )

  it.each(['Dimanche', 'Gourmand', 'Barbecue de l’été', 'Recettes de mamie'])(
    'moves « %s » under them on the narrower phones only, where its long word would break',
    (name) => {
      expect(ownRowOf(name, 'menu')).toBe('narrow')
    },
  )

  it.each(['Classiques', 'Anti-gaspillage', 'CHOCOLAT', 'a '.repeat(31)])(
    'moves « %s » under them on every phone: it would break inside a word, or run too long',
    (name) => {
      expect(ownRowOf(name, 'menu')).toBe('always')
    },
  )

  it.each(['Vin', 'De la mer', 'Thé !'])('keeps « %s » beside a button with its word', (name) => {
    expect(ownRowOf(name, 'button')).toBe('never')
  })

  it.each(['Noël', 'Menu', 'Miam Miam'])(
    'moves « %s » under such a button on the narrower phones only',
    (name) => {
      expect(ownRowOf(name, 'button')).toBe('narrow')
    },
  )

  it.each(['Repas', 'NOËL', 'Les plats du soir'])(
    'moves « %s » under such a button on every phone, as it leaves much less room',
    (name) => {
      expect(ownRowOf(name, 'button')).toBe('always')
    },
  )
})
