import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { CodeField, type CodeFieldProps } from './CodeField'

function Typed({ initial = '', ...props }: Partial<CodeFieldProps> & { initial?: string }) {
  const [code, setCode] = useState(initial)
  return <CodeField {...props} value={code} onChange={setCode} />
}

const field = () => screen.getByLabelText('Code de ton application')

describe('CodeField', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is one field, which the phone can fill and which opens the digits', async () => {
    const { container } = render(<Typed />)

    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(field()).toHaveAttribute('autocomplete', 'one-time-code')
    expect(field()).toHaveAttribute('inputmode', 'numeric')
    await expectNoAccessibilityViolations(container)
  })

  it('takes the digits typed one by one, and erases from the last', async () => {
    const user = userEvent.setup()
    render(<Typed />)

    await user.type(field(), '48a2')
    expect(field()).toHaveValue('482')
    await user.keyboard('{Backspace}')

    expect(field()).toHaveValue('48')
  })

  it('takes a code pasted with its space', async () => {
    const user = userEvent.setup()
    render(<Typed />)

    await user.click(field())
    await user.paste('482 913')

    expect(field()).toHaveValue('482913')
  })

  it('keeps a refused code on the screen, and starts a new one at the first keystroke', async () => {
    const user = userEvent.setup()
    render(<Typed initial="482913" error="Ce code ne marche pas." />)

    expect(field()).toBeInvalid()
    expect(field()).toHaveAccessibleDescription('Ce code ne marche pas.')
    expect(field()).toHaveValue('482913')
    await user.type(field(), '7')

    expect(field()).toHaveValue('7')
  })

  it('says how long the code on the phone still lasts', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-30T10:00:12Z'))
    render(<Typed />)

    expect(screen.getByText('Le code change dans 18 s')).toBeVisible()
    act(() => {
      vi.advanceTimersByTime(18_000)
    })

    expect(screen.getByText('Le code change dans 30 s')).toBeVisible()
  })

  it('takes nothing while it is off', () => {
    render(<Typed disabled />)

    expect(field()).toBeDisabled()
    expect(screen.queryByText(/Le code change/)).not.toBeInTheDocument()
  })
})
