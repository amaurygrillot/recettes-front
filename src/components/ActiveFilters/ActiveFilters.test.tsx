import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ActiveFilters, type ActiveFilter } from './ActiveFilters'

const chip = (label: string, onRemove = vi.fn()): ActiveFilter => ({
  key: label,
  label,
  removeLabel: `Retirer le filtre ${label}`,
  onRemove,
})

describe('ActiveFilters', () => {
  it('is nothing without a filter, a locked one or anything before them', () => {
    const { container } = render(<ActiveFilters filters={[]} onClearAll={vi.fn()} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('keeps the locked criterion first, and drops a filter with one touch', async () => {
    const onRemove = vi.fn()
    const user = userEvent.setup()
    render(
      <ActiveFilters
        filters={[chip('Desserts', onRemove)]}
        locked={{ label: 'Noël', lockedPrefix: 'Liste verrouillée :' }}
        onClearAll={vi.fn()}
      />,
    )

    expect(screen.getByText('Noël')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retirer le filtre Desserts' }))

    expect(onRemove).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Tout effacer' })).not.toBeInTheDocument()
  })

  it('offers « Tout effacer » from two filters', async () => {
    const onClearAll = vi.fn()
    const user = userEvent.setup()
    render(<ActiveFilters filters={[chip('Desserts'), chip('Four')]} onClearAll={onClearAll} />)

    await user.click(screen.getByRole('button', { name: 'Tout effacer' }))

    expect(onClearAll).toHaveBeenCalledOnce()
  })
})
