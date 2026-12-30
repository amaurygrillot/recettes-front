import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { VisitCounting } from '../../api/statistics'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import {
  adminUrls,
  comparedPeriodOf,
  COUNTED,
  everyDay,
  memberSummary,
  NEVER_COUNTED,
  registration,
  registrationsHandler,
  signInAsAdmin,
  visitedRecipe,
} from '../../test/fakeAdmin'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminDashboardScreen } from './AdminDashboardScreen'

interface Site {
  counting?: VisitCounting
  /** Nothing happened at all. */
  quiet?: boolean
}

function open({ counting = COUNTED, quiet = false }: Site = {}, search = '') {
  const added = (count: number) => (quiet ? 0 : count)
  const counted = counting !== NEVER_COUNTED && !quiet
  server.use(
    registrationsHandler([registration('mamie.jo'), registration('toto75')]),
    http.get(adminUrls.dashboard, ({ request }) => {
      const period = comparedPeriodOf(request)
      return HttpResponse.json({
        period,
        pendingRegistrations: 2,
        members: { total: 12, added: added(2) },
        recipes: { total: 87, added: added(9) },
        lists: { total: 23, added: 0 },
        createdRecipes: everyDay(period, added(1), 0),
      })
    }),
    http.get(adminUrls.visits, ({ request }) => {
      const period = comparedPeriodOf(request)
      return HttpResponse.json({
        period,
        counting,
        visits: everyDay(period, counted ? 50 : 0, counted ? 40 : 0),
      })
    }),
    http.get(adminUrls.visitedRecipes, () =>
      HttpResponse.json({
        content: [
          visitedRecipe('Gratin de courge', { id: 'gratin' }),
          visitedRecipe('Bouillon', { visits: 0 }),
        ],
        last: true,
        totalElements: 2,
      }),
    ),
    http.get(adminUrls.members, () =>
      HttpResponse.json({ content: [memberSummary('odile74')], last: true, totalElements: 1 }),
    ),
  )
  return renderRoutes([{ path: '/', element: <AdminDashboardScreen /> }], `/${search}`)
}

const tile = (label: string) =>
  within(screen.getAllByText(label, { selector: 'dt' })[0]?.parentElement ?? document.body)

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

it('says who waits, how much there is, and how it moved', async () => {
  const { container } = open()
  expect(await screen.findByText('87')).toBeVisible()
  expect(await screen.findByRole('link', { name: /2 comptes attendent/ })).toHaveAttribute(
    'href',
    '/admin/comptes',
  )
  expect(tile('Membres').getByText('2 de plus')).toBeVisible()
  expect(tile('Listes').getByText('pareil qu’avant')).toBeVisible()
  expect(tile('Visites').getByText(/^1.500$/)).toBeVisible()
  expect(tile('Visites').getByText(/25.% de plus/)).toBeVisible()
  expect(screen.queryByText('Derniers inscrits')).not.toBeInTheDocument()
  await expectNoAccessibilityViolations(container)
})

it('gives a chart in numbers too', async () => {
  const user = userEvent.setup()
  open()
  const card = within(await screen.findByRole('region', { name: 'Visites' }))
  await user.click(card.getByRole('button', { name: 'Voir les chiffres' }))
  const numbers = screen.getByRole('table', { name: 'Visites' })
  expect(within(numbers).getAllByText('350')).toHaveLength(4)
  expect(within(numbers).getAllByText('avant : 280')).toHaveLength(4)
  await user.click(screen.getByRole('button', { name: 'Voir le graphique' }))
  expect(screen.getByRole('img', { name: 'Visites, graphique en barres' })).toBeVisible()
})

it('leads to the visits of a recipe with the same period', async () => {
  open({}, '?periode=week')
  expect(await screen.findByRole('link', { name: /Gratin de courge.*96 visites/ })).toHaveAttribute(
    'href',
    '/admin/visites/gratin?periode=week',
  )
  expect(screen.getByRole('link', { name: 'Toutes les recettes' })).toHaveAttribute(
    'href',
    '/admin/visites?periode=week',
  )
  // Nobody opened it.
  expect(screen.queryByText('Bouillon')).not.toBeInTheDocument()
})

it('has the newest members on a desktop', async () => {
  installMatchMedia(1280)
  const { container } = open()
  expect(await screen.findByRole('link', { name: /odile74.*inscrit le/ })).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('shows no visit where they are not counted, and says so', async () => {
  open({ counting: NEVER_COUNTED })
  expect(await screen.findByText('Les visites ne sont pas comptées sur ce site.')).toBeVisible()
  expect(screen.getByText('87')).toBeVisible()
  expect(screen.queryByText('Visites')).not.toBeInTheDocument()
  expect(screen.queryByText('Les plus vues')).not.toBeInTheDocument()
})

it('compares with nothing once the count has stopped, and says so', async () => {
  open({ counting: { ...COUNTED, enabled: false } })
  expect(await screen.findByText('Les visites ne sont plus comptées.')).toBeVisible()
  expect(tile('Visites').queryByText(/de plus|de moins/)).not.toBeInTheDocument()
})

it('compares with nothing when the count is younger, and says since when', async () => {
  const { from } = comparedPeriodOf(new Request('https://x.test/'))
  open({ counting: { enabled: true, since: from } })
  expect(await screen.findByText(/^Visites comptées depuis le/)).toBeVisible()
  expect(tile('Visites').queryByText(/de plus/)).not.toBeInTheDocument()
})

it.each([[COUNTED], [NEVER_COUNTED]])('says that nothing happened', async (counting) => {
  open({ quiet: true, counting })
  expect(await screen.findByText('Rien sur cette période')).toBeVisible()
  expect(screen.queryAllByText('Les visites ne sont pas comptées sur ce site.')).toHaveLength(
    counting.enabled ? 0 : 1,
  )
  expect(screen.queryByText('87')).not.toBeInTheDocument()
})

it('keeps the rest when the visits fail', async () => {
  const user = userEvent.setup()
  open()
  let failing = true
  server.use(http.get(adminUrls.visits, () => (failing ? problemResponse(500) : undefined)))
  expect(await screen.findByText('Les visites ne se chargent pas.')).toBeVisible()
  expect(screen.getByText('87')).toBeVisible()
  failing = false
  await user.click(screen.getByRole('button', { name: 'Réessayer' }))
  expect(await screen.findByRole('region', { name: 'Visites' })).toBeVisible()
})

it('keeps the visits when the rest fails', async () => {
  open()
  server.use(http.get(adminUrls.dashboard, () => problemResponse(500)))
  expect(await screen.findByText('Les chiffres ne se chargent pas.')).toBeVisible()
  expect(screen.getByRole('region', { name: 'Visites' })).toBeVisible()
})
