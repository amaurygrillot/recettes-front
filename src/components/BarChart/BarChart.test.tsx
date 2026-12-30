import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { BarChart, type ChartBar } from './BarChart'

const bar = (key: string, value?: number, previous?: number): ChartBar => ({
  key,
  short: key,
  long: `${key} déc.`,
  value,
  previous,
})
const legend = { current: '30 derniers jours', previous: 'les 30 d’avant' }

it('shows the number of the last bar, then of the one pointed at', async () => {
  const { container } = render(
    <BarChart label="Visites" legend={legend} bars={[bar('a', 262, 240), bar('b', 372, 290)]} />,
  )
  expect(screen.getByRole('img', { name: 'Visites' })).toBeVisible()
  expect(screen.getByText('372')).toBeVisible()
  const first = container.querySelectorAll('.flex-1.relative')[1]
  if (first) fireEvent.pointerEnter(first)
  expect(screen.getByText('262')).toBeVisible()
  expect(screen.queryByText('372')).not.toBeInTheDocument()
  await expectNoAccessibilityViolations(container)
})

it('says nothing of a period before that is not known', () => {
  render(<BarChart label="Visites" legend={legend} bars={[bar('a'), bar('b', 3)]} />)
  expect(screen.getByText('30 derniers jours')).toBeVisible()
  expect(screen.queryByText('les 30 d’avant')).not.toBeInTheDocument()
})

it('writes only the labels there is room for, the last one always', () => {
  const days = Array.from({ length: 14 }, (_, index) => bar(`${index + 1}–${index + 7}`, 1))
  render(<BarChart label="Visites" legend={legend} bars={days} />)
  expect(screen.getByText('14–20')).toBeVisible()
  expect(screen.queryByText('13–19')).not.toBeInTheDocument()
})
