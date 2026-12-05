import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StepNumber } from './StepNumber'

describe('StepNumber', () => {
  it('shows the number, hidden from assistive technology which hears it from the list', () => {
    render(<StepNumber number={3} />)

    expect(screen.getByText('3').closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('draws the thread to the next step when one follows', () => {
    const { container } = render(<StepNumber number={1} threaded />)

    expect(container.querySelector('[data-thread]')).not.toBeNull()
  })

  it('draws no thread after the last step', () => {
    const { container } = render(<StepNumber number={8} />)

    expect(container.querySelector('[data-thread]')).toBeNull()
  })
})
