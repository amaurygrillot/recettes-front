import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { adminUrls, signInAsAdmin } from '../../test/fakeAdmin'
import { TREE } from '../../test/fakeRecipeBackend'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminRecipesScreen } from './AdminRecipesScreen'

const RECIPES = [
  {
    id: 'gratin',
    title: 'Gratin de courge',
    author: { id: 'a', username: 'odile74' },
    categories: [{ id: 'plats', name: 'Plats' }],
    createdAt: '2026-12-27T10:00:00Z',
  },
  {
    id: 'soupe',
    title: 'Soupe de panais',
    author: { id: 'b', username: 'marcel_b' },
    createdAt: '2026-12-18T10:00:00Z',
    hiddenAt: '2026-12-28T10:00:00Z',
  },
]

function open(path = '/') {
  const asked: URLSearchParams[] = []
  server.use(
    http.get(`${API_BASE_URL}/categories/hierarchy`, () => HttpResponse.json(TREE)),
    http.get(adminUrls.recipes, ({ request }) => {
      const query = new URL(request.url).searchParams
      asked.push(query)
      const wanted = query.get('titleOrAuthor') ?? ''
      const content = RECIPES.filter(({ title, author }) =>
        `${title} ${author.username}`.includes(wanted),
      )
      return HttpResponse.json({ content, last: true, totalElements: content.length })
    }),
  )
  return {
    asked,
    ...renderRoutes(
      [
        { path: '/', element: <AdminRecipesScreen /> },
        { path: '*', element: <p>Ailleurs</p> },
      ],
      path,
    ),
  }
}

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

it('lists every recipe, and says which are hidden', async () => {
  const { container } = open()
  expect(await screen.findByRole('link', { name: /Soupe de panais.*Masquée/ })).toHaveAttribute(
    'href',
    '/admin/recettes/soupe',
  )
  expect(screen.getByRole('link', { name: /Gratin.*odile74 · 27 déc. 2026/ })).toBeVisible()
  expect(screen.getByText('2 recettes, la plus récente d’abord')).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('searches titles and authors in one field, within a category', async () => {
  const user = userEvent.setup()
  const { asked, router } = open()
  await user.click(await screen.findByRole('button', { name: 'Plats' }))
  await user.type(screen.getByRole('searchbox'), 'marcel')

  await waitFor(() => {
    expect(asked.at(-1)?.get('titleOrAuthor')).toBe('marcel')
  })
  expect(asked.at(-1)?.get('categoryId')).toBe('plats')
  expect(router.state.location.search).toBe('?categorie=plats&recherche=marcel')
  await waitFor(() => {
    expect(screen.queryByText('Gratin de courge')).not.toBeInTheDocument()
  })
})

it('offers every recipe again when nothing is found', async () => {
  const user = userEvent.setup()
  open('/?recherche=choucroute&categorie=plats')
  await user.click(await screen.findByRole('button', { name: 'Voir toutes les recettes' }))
  expect(await screen.findByText('Gratin de courge')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Toutes' })).toHaveAttribute('aria-pressed', 'true')
})

it('is a table on a desktop, ordered from its headers', async () => {
  installMatchMedia(1280)
  const user = userEvent.setup()
  const { asked, container } = open()
  const row = within(await screen.findByRole('row', { name: /Gratin de courge/ }))
  expect(row.getByRole('cell', { name: 'Visible' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Auteur' }))
  await waitFor(() => {
    expect(asked.at(-1)?.toString()).toContain('sortBy=AUTHOR&direction=ASC')
  })
  expect(await screen.findByText('2 recettes')).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('says that the recipes do not load', async () => {
  open()
  server.use(http.get(adminUrls.recipes, () => problemResponse(500)))
  expect(await screen.findByText('Les recettes ne se chargent pas.')).toBeVisible()
})
