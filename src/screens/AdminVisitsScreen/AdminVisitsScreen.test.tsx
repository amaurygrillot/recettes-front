import { screen, waitFor, within } from '@testing-library/react'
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
  NEVER_COUNTED,
  signInAsAdmin,
  visitedRecipe,
} from '../../test/fakeAdmin'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminVisitsScreen } from './AdminVisitsScreen'

const RECIPES = [
  visitedRecipe('Gratin'),
  visitedRecipe('Soupe', { visits: 71, previousVisits: 73, hiddenAt: '2026-12-28T10:00:00Z' }),
]

function open(search = '', counting: VisitCounting = COUNTED) {
  const asked: URLSearchParams[] = []
  server.use(
    http.get(adminUrls.visits, ({ request }) => {
      const period = comparedPeriodOf(request)
      return HttpResponse.json({ period, counting, visits: everyDay(period, 1, 1) })
    }),
    http.get(adminUrls.visitedRecipes, ({ request }) => {
      const query = new URL(request.url).searchParams
      asked.push(query)
      const content = RECIPES.filter(({ title }) =>
        title.includes(query.get('titleOrAuthor') ?? ''),
      )
      return HttpResponse.json({ content, last: true, totalElements: content.length })
    }),
  )
  return { asked, ...renderRoutes([{ path: '/', element: <AdminVisitsScreen /> }], `/${search}`) }
}

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

it('lists the recipes with their visits and how they moved', async () => {
  const { container } = open('?periode=week')
  expect(await screen.findByText('2 recettes, 7 derniers jours')).toBeVisible()
  const gratin = screen.getByRole('link', { name: /Gratin/ })
  expect(gratin).toHaveAttribute('href', '/admin/visites/Gratin?periode=week')
  expect(await within(gratin).findByText('12 de plus')).toBeVisible()
  expect(screen.getByRole('link', { name: /Soupe.*Masquée.*2 de moins/ })).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('has four orders, and a search', async () => {
  const user = userEvent.setup()
  const { asked } = open()
  const sort = await screen.findByLabelText('Trier')
  expect(
    within(sort)
      .getAllByRole('option')
      .map(({ textContent }) => textContent),
  ).toEqual(['Les plus vues', 'Les moins vues', 'Celles qui montent', 'Celles qui baissent'])
  await user.selectOptions(sort, 'Celles qui baissent')
  await user.type(screen.getByRole('searchbox'), 'choucroute')
  expect(await screen.findByText('Aucune recette trouvée')).toBeVisible()
  expect(asked.at(-1)?.toString()).toMatch(/choucroute.*sortBy=CHANGE&direction=ASC/)
  await user.click(screen.getByRole('button', { name: 'Voir toutes les recettes' }))
  expect(await screen.findByText('Gratin')).toBeVisible()
})

it('is a table on a desktop, ordered from its headers', async () => {
  installMatchMedia(1280)
  const user = userEvent.setup()
  const { asked, container } = open()
  const row = within(await screen.findByRole('row', { name: /Gratin/ }))
  expect(await row.findByRole('cell', { name: '84' })).toBeVisible()
  expect(row.getByRole('cell', { name: '212' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Depuis sa publication' }))
  await waitFor(() => {
    expect(asked.at(-1)?.toString()).toContain('sortBy=TOTAL_VISITS&direction=DESC')
  })
  await expectNoAccessibilityViolations(container)
})

it('compares with nothing when the period before was not counted', async () => {
  installMatchMedia(1280)
  const { from } = comparedPeriodOf(new Request('https://x.test/'))
  open('', { enabled: true, since: from })
  expect(await screen.findByText(/^Visites comptées depuis le/)).toBeVisible()
  const row = within(await screen.findByRole('row', { name: /Gratin/ }))
  expect(row.getAllByRole('cell', { name: '–' })).toHaveLength(2)
})

it('has nothing to list where the visits are not counted', async () => {
  open('', NEVER_COUNTED)
  expect(await screen.findByText('Les visites ne sont pas comptées sur ce site.')).toBeVisible()
  expect(screen.queryByText('Gratin')).not.toBeInTheDocument()
})

it('says that the visits do not load', async () => {
  open()
  server.use(http.get(adminUrls.visitedRecipes, () => problemResponse(500)))
  expect(await screen.findByText('Les visites ne se chargent pas.')).toBeVisible()
})
