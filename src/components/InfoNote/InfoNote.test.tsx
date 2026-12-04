import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { InfoNote } from './InfoNote'

describe('InfoNote', () => {
  it('says its sentence, with a drawing that is not read', () => {
    const { container } = render(<InfoNote>La liste est pleine.</InfoNote>)

    expect(screen.getByText('La liste est pleine.')).toBeVisible()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  // The card that adapts quantities already announces what changed.
  it('is not a live region', () => {
    render(<InfoNote size="plain">Seuls les ingrédients changent.</InfoNote>)

    expect(screen.getByText('Seuls les ingrédients changent.')).toBeVisible()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<InfoNote size="plain">Seuls les ingrédients changent.</InfoNote>)

    await expectNoAccessibilityViolations(container)
  })

  it('draws no « i » for what went well', () => {
    const { container } = render(<InfoNote tone="success">Liste créée.</InfoNote>)

    expect(container.querySelector('svg')).toBeNull()
  })
})
