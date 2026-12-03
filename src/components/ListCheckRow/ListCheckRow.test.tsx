import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { ListCheckRow, type ListCheckRowProps } from './ListCheckRow'

function renderRow(props: Partial<ListCheckRowProps> = {}) {
  const onToggle = vi.fn()
  const view = render(
    <ul>
      <ListCheckRow
        emoji="🎄"
        name="Noël"
        detail="12 recettes"
        label="Noël, 12 recettes"
        checked={false}
        busy={false}
        full={false}
        onToggle={onToggle}
        {...props}
      />
    </ul>,
  )
  return { onToggle, user: userEvent.setup(), ...view }
}

const box = () => screen.getByRole('checkbox', { name: 'Noël, 12 recettes' })

describe('ListCheckRow', () => {
  it('is one checkbox, named for the list, that a touch anywhere on the row ticks', async () => {
    const { onToggle, user } = renderRow()

    expect(box()).not.toBeChecked()
    await user.click(screen.getByText('12 recettes'))

    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('cannot be touched again while it waits, and says that it does', async () => {
    const { onToggle, user } = renderRow({ busy: true })

    await user.click(box())

    expect(onToggle).not.toHaveBeenCalled()
    expect(box()).toHaveAttribute('aria-busy', 'true')
    expect(box()).toHaveAccessibleDescription('Enregistrement en cours')
  })

  it('cannot be ticked when the list is full, and stays reachable', async () => {
    const { onToggle, user } = renderRow({ full: true })

    await user.tab()
    await user.keyboard(' ')

    expect(box()).toHaveFocus()
    expect(box()).toHaveAttribute('aria-disabled', 'true')
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('says under the row why a change did not go through', () => {
    renderRow({ error: 'Pas ajoutée à Noël.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Pas ajoutée à Noël.')
    expect(box()).toHaveAccessibleDescription('Pas ajoutée à Noël.')
  })

  it('has no accessibility violation', async () => {
    const { container } = renderRow({ checked: true })

    await expectNoAccessibilityViolations(container)
  })
})
