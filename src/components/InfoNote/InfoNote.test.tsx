import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { InfoNote } from './InfoNote'

describe('InfoNote', () => {
  it('says its sentence, with a drawing that is not read', () => {
    const { container } = render(<InfoNote>La liste est pleine.</InfoNote>)

    expect(screen.getByText('La liste est pleine.')).toBeVisible()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws no « i » for what went well', () => {
    const { container } = render(<InfoNote tone="success">Liste créée.</InfoNote>)

    expect(container.querySelector('svg')).toBeNull()
  })
})
