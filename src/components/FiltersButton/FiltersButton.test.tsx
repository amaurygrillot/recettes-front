import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FiltersButton } from './FiltersButton'

describe('FiltersButton', () => {
  it.each([
    [0, false, 'Filtres'],
    [1, false, 'Filtres, 1 actif'],
    [2, true, 'Filtres, 2 actifs'],
  ])('is named for %i filter(s) in force', async (count, labelled, name) => {
    const onOpen = vi.fn()
    const user = userEvent.setup()
    render(<FiltersButton count={count} labelled={labelled} onOpen={onOpen} />)

    await user.click(screen.getByRole('button', { name }))

    expect(onOpen).toHaveBeenCalledOnce()
  })
})
