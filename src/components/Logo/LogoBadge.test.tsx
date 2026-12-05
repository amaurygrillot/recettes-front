import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { LogoBadge } from './LogoBadge'

describe('LogoBadge', () => {
  it('is one picture, named after the app, with the name written under the cocotte', () => {
    render(<LogoBadge />)

    const logo = screen.getByRole('img', { name: 'Il en reste un peu' })

    expect(within(logo).getByText('Il en reste un peu')).toBeVisible()
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<LogoBadge large />)

    await expectNoAccessibilityViolations(container)
  })
})
