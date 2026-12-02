import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SortControl } from './SortControl'

const CHOICES = [
  { value: 'new', label: 'Plus récentes' },
  { value: 'title', label: 'Titre A → Z' },
] as const

describe('SortControl', () => {
  it('says the order in force, offers the orders in a sheet, and applies the one touched', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<SortControl choices={CHOICES} value="new" onChange={onChange} asList={false} />)

    await user.click(screen.getByRole('button', { name: 'Trier : Plus récentes' }))
    const sheet = await screen.findByRole('dialog', { name: 'Trier' })
    await user.click(within(sheet).getByRole('radio', { name: 'Titre A → Z' }))

    expect(onChange).toHaveBeenCalledExactlyOnceWith('title')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('names its sheet as it is told', async () => {
    const user = userEvent.setup()
    render(
      <SortControl
        choices={CHOICES}
        value="new"
        onChange={vi.fn()}
        asList={false}
        title="Trier par"
      />,
    )

    await user.click(screen.getByRole('button', { name: /Trier/ }))

    expect(await screen.findByRole('dialog', { name: 'Trier par' })).toBeVisible()
  })

  it('is the browser’s own list where it is asked to', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<SortControl choices={CHOICES} value="new" onChange={onChange} asList />)

    await user.selectOptions(screen.getByRole('combobox', { name: /Trier/ }), 'Titre A → Z')

    expect(onChange).toHaveBeenCalledExactlyOnceWith('title')
  })
})
