import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { CarnetSegments, type CarnetSegment } from './CarnetSegments'

function renderSegments(current: CarnetSegment) {
  return render(
    <MemoryRouter>
      <CarnetSegments current={current} recipesPath="/mes-recettes" listsPath="/mes-listes" />
    </MemoryRouter>,
  )
}

describe('CarnetSegments', () => {
  it('is a navigation named « Carnet » with two links, each at its address', () => {
    renderSegments('recipes')

    const carnet = screen.getByRole('navigation', { name: 'Carnet' })
    expect(carnet).toBeVisible()
    expect(screen.getByRole('link', { name: 'Mes recettes' })).toHaveAttribute(
      'href',
      '/mes-recettes',
    )
    expect(screen.getByRole('link', { name: 'Mes listes' })).toHaveAttribute('href', '/mes-listes')
  })

  it.each([
    ['recipes', 'Mes recettes', 'Mes listes'],
    ['lists', 'Mes listes', 'Mes recettes'],
  ] as const)('marks only the segment being shown (%s) as the current page', (current, on, off) => {
    renderSegments(current)

    expect(screen.getByRole('link', { name: on })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: off })).not.toHaveAttribute('aria-current')
  })

  it('has no accessibility violation', async () => {
    const { container } = renderSegments('lists')

    await expectNoAccessibilityViolations(container)
  })
})
