import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import type { VisitCounting, VisitedRecipe } from '../../api/statistics'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import {
  adminUrls,
  comparedPeriodOf,
  COUNTED,
  daysFromNow,
  everyDay,
  NEVER_COUNTED,
  signInAsAdmin,
  visitedRecipe,
} from '../../test/fakeAdmin'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminRecipeVisitsScreen } from './AdminRecipeVisitsScreen'

interface Shown {
  changes?: Partial<VisitedRecipe>
  counting?: VisitCounting
  daily?: number
  search?: string
}

function open({ changes, counting = COUNTED, daily = 2, search = '' }: Shown = {}) {
  server.use(
    http.get(adminUrls.recipeVisits, ({ request }) => {
      const period = comparedPeriodOf(request)
      return HttpResponse.json({
        period,
        counting,
        recipe: visitedRecipe('Pain perdu', { id: 'pain', ...changes }),
        rank: 5,
        recipeCount: 87,
        visits: everyDay(period, daily, 1),
      })
    }),
  )
  return renderRoutes(
    [{ path: '/admin/visites/:id', element: <AdminRecipeVisitsScreen /> }],
    `/admin/visites/pain${search}`,
  )
}

beforeEach(signInAsAdmin)

it('says how much a recipe is opened, its place, and how it moves', async () => {
  const { container } = open({ search: '?tri=CHANGE-ASC' })
  expect(await screen.findByRole('heading', { level: 1, name: 'Pain perdu' })).toBeVisible()
  expect(screen.getByText('odile74 · publiée le 4 nov. 2021')).toBeVisible()
  expect(screen.getByText('30 de plus')).toBeVisible()
  expect(screen.getByText('sur 87 recettes')).toBeVisible()
  expect(screen.getByRole('region', { name: 'Par semaine' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Ouvrir la recette' })).toHaveAttribute(
    'href',
    '/admin/recettes/pain',
  )
  expect(screen.getByRole('link', { name: 'Visites par recette' })).toHaveAttribute(
    'href',
    '/admin/visites?tri=CHANGE-ASC',
  )
  await expectNoAccessibilityViolations(container)
})

it('changes its bars with the period', async () => {
  const user = userEvent.setup()
  open()
  await user.click(await screen.findByRole('button', { name: '12 mois' }))
  expect(await screen.findByRole('region', { name: 'Par mois' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: '7 j' }))
  expect(await screen.findByRole('region', { name: 'Par jour' })).toBeVisible()
})

it('says when it was published rather than drawing zeros before', async () => {
  const user = userEvent.setup()
  open({ changes: { createdAt: daysFromNow(-10) } })
  expect(await screen.findByText(/^Publiée le .* : rien avant\.$/)).toBeVisible()
  expect(screen.queryByText(/de plus/)).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Voir les chiffres' }))
  expect(screen.getAllByRole('cell', { name: '–' }).length).toBeGreaterThan(1)
})

it('says that nobody opened it', async () => {
  open({ daily: 0, changes: { hiddenAt: '2026-12-28T10:00:00Z' } })
  expect(await screen.findByText('Pas encore de visite')).toBeVisible()
  expect(screen.getByText('Masquée')).toBeVisible()
})

it('does not say that nobody came when nobody was counting', async () => {
  open({ daily: 0, counting: { ...COUNTED, enabled: false } })
  expect(await screen.findByText('Les visites ne sont plus comptées.')).toBeVisible()
  expect(screen.queryByText(/Personne ne l’a ouverte/)).not.toBeInTheDocument()
})

it('says that the visits are not counted', async () => {
  open({ daily: 0, counting: NEVER_COUNTED })
  expect(await screen.findByText('Les visites ne sont pas comptées sur ce site.')).toBeVisible()
})

it.each([
  [404, 'Cette recette n’existe plus.'],
  [500, 'Les visites ne se chargent pas.'],
])('explains a %i', async (status, words) => {
  open()
  server.use(http.get(adminUrls.recipeVisits, () => problemResponse(status)))
  expect(await screen.findByText(words)).toBeVisible()
})
