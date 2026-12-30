import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { daysBefore, toParisDay } from '../../lib/calendarDays'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { renderRoutes } from '../../test/renderRoutes'
import { periodProblem, usePeriod } from './period'
import { PeriodPicker } from './PeriodPicker'

const today = toParisDay(new Date())

function Page() {
  const state = usePeriod()
  return (
    <>
      <PeriodPicker state={state} />
      <p>{`${state.period.from} → ${state.period.to}`}</p>
      <p>{state.words.current}</p>
    </>
  )
}
const open = (search = '') => renderRoutes([{ path: '/', element: <Page /> }], `/${search}`)

it('is the last 30 days until another is chosen, then the address says it', async () => {
  const user = userEvent.setup()
  const { router } = open()
  expect(screen.getByText(`${daysBefore(today, 29)} → ${today}`)).toBeVisible()
  expect(screen.getByRole('button', { name: '30 j' })).toHaveAttribute('aria-pressed', 'true')

  await user.click(screen.getByRole('button', { name: '7 j' }))
  expect(screen.getByText(`${daysBefore(today, 6)} → ${today}`)).toBeVisible()
  expect(router.state.location.search).toBe('?periode=week')
  await user.click(screen.getByRole('button', { name: '30 j' }))
  expect(router.state.location.search).toBe('')
})

it('starts a year on the first of a month', () => {
  open('?periode=year')
  expect(screen.getByText(/^\d{4}-\d{2}-01 →/)).toBeVisible()
  expect(screen.getByText('12 derniers mois')).toBeVisible()
})

it('takes two dates, and says what they are compared with', async () => {
  const user = userEvent.setup()
  const { router } = open()
  await user.click(screen.getByRole('button', { name: 'Autre' }))
  const sheet = within(screen.getByRole('dialog', { name: 'Choisir les dates' }))
  const [from, to] = [sheet.getByLabelText('Du'), sheet.getByLabelText('Au')]
  await user.clear(from)
  await user.clear(to)
  await user.click(sheet.getByRole('button', { name: 'Afficher' }))
  expect(sheet.getByText('Choisis les deux dates.')).toBeVisible()

  await user.type(from, '2026-03-11')
  await user.type(to, '2026-03-20')
  expect(sheet.getByText(/du 1 mars 2026 au 10 mars 2026/)).toBeVisible()
  await expectNoAccessibilityViolations(screen.getByRole('dialog'))
  await user.click(sheet.getByRole('button', { name: 'Afficher' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(router.state.location.search).toBe('?periode=custom&du=2026-03-11&au=2026-03-20')
  expect(screen.getByText('2026-03-11 → 2026-03-20')).toBeVisible()
})

it.each(['?periode=custom&du=2026-02-30&au=2026-03-20', '?periode=custom', '?periode=nimporte'])(
  'is the usual 30 days when the address makes no sense (%s)',
  (search) => {
    open(search)
    expect(screen.getByText(`${daysBefore(today, 29)} → ${today}`)).toBeVisible()
  },
)

it.each([
  ['', '2026-03-20', /deux dates/],
  ['2026-03-20', '2026-03-11', /avant la dernière/],
  ['2026-03-20', '2026-12-31', /aujourd’hui/],
  ['2024-01-01', '2026-03-11', /Deux ans/],
])('refuses what the server would (%s to %s)', (from, to, problem) => {
  expect(periodProblem({ from, to }, '2026-12-30')).toMatch(problem)
})
