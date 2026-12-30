import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StepProgress } from './StepProgress'

describe('StepProgress', () => {
  it('says the step once: the bar only draws it', () => {
    render(<StepProgress step={2} total={3} />)

    expect(screen.getByText('Étape 2 sur 3')).toBeVisible()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
