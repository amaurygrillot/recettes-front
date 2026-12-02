import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { AddToListButton } from './AddToListButton'

describe('AddToListButton', () => {
  it('is named for the recipe, and tells which button was pressed', async () => {
    const onPress = vi.fn()
    const { container } = render(
      <AddToListButton recipeId="r-1" recipeTitle="Tarte" onPress={onPress} />,
    )
    const button = screen.getByRole('button', { name: 'Ajouter Tarte à une liste' })

    await userEvent.setup().click(button)

    expect(onPress).toHaveBeenCalledWith(button)
    expect(button).toHaveAttribute('data-add-to-list', 'r-1')
    await expectNoAccessibilityViolations(container)
  })
})
