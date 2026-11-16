import { renderHook } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useNavigationActive } from './useNavigationActive'

function activeAt(path: string, rule: Parameters<typeof useNavigationActive>[0]): boolean {
  return renderHook(() => useNavigationActive(rule), {
    wrapper: ({ children }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>,
  }).result.current
}

const MY_RECIPES = { to: '/mes-recettes', alsoActiveOn: ['/mes-listes'] }

describe('useNavigationActive', () => {
  it.each([
    ['its own page', '/mes-recettes'],
    ['the pages beneath it', '/mes-recettes/anything'],
    ['the second segment of the carnet', '/mes-listes'],
    ['an open list', '/mes-listes/l-1'],
    ['a trailing slash and another case', '/Mes-Listes/'],
  ])('keeps « Mes recettes » lit on %s', (_name, path) => {
    expect(activeAt(path, MY_RECIPES)).toBe(true)
  })

  it.each(['/', '/compte', '/mes-listes-autres', '/rechercher'])(
    'does not light it on %s',
    (path) => {
      expect(activeAt(path, MY_RECIPES)).toBe(false)
    },
  )

  it('lights the home tab on the home page only', () => {
    expect(activeAt('/', { to: '/', end: true })).toBe(true)
    expect(activeAt('/compte', { to: '/', end: true })).toBe(false)
  })
})
