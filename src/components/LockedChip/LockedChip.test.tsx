import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LockedChip } from './LockedChip'

describe('LockedChip', () => {
  it('says after its label that it is locked, and is no control', () => {
    const { container } = render(<LockedChip label="Mes recettes" lockedLabel="verrouillé" />)

    expect(container).toHaveTextContent('Mes recettes verrouillé')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says before its label what it is, when the label alone would not', () => {
    const { container } = render(<LockedChip label="Noël" lockedPrefix="Liste verrouillée :" />)

    expect(container).toHaveTextContent('Liste verrouillée : Noël')
  })
})
