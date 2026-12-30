import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { AdminAction } from '../../api/adminActions'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { ADMIN_ID, adminAction, adminUrls, signInAsAdmin } from '../../test/fakeAdmin'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminActionsScreen } from './AdminActionsScreen'

/** The journal in pages of one, and the questions it was asked. */
function serveJournal(actions: readonly AdminAction[]) {
  const asked: URLSearchParams[] = []
  server.use(
    http.get(adminUrls.admins, () =>
      HttpResponse.json([
        { id: ADMIN_ID, username: 'papi.lu' },
        { id: 'admin-2', username: 'odile74' },
      ]),
    ),
    http.get(adminUrls.actions, ({ request }) => {
      const query = new URL(request.url).searchParams
      asked.push(query)
      const page = Number(query.get('page'))
      return HttpResponse.json({
        content: actions.slice(page, page + 1),
        number: page,
        last: page + 1 >= actions.length,
        totalElements: actions.length,
      })
    }),
  )
  return asked
}

const open = (path = '/') => renderRoutes([{ path: '/', element: <AdminActionsScreen /> }], path)

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

it('tells who did what, and whether it worked, a page at a time', async () => {
  const user = userEvent.setup()
  serveJournal([
    adminAction(),
    adminAction({
      id: 'action-2',
      type: 'LOGIN_CODE_REFUSED',
      outcome: 'FAILURE',
      actorId: 'admin-2',
      actorUsername: 'odile74',
    }),
  ])
  const { container } = open()

  const today = within(await screen.findByRole('region', { name: 'Aujourd’hui' }))
  expect(today.getByText(/Soupe de panais/)).toBeVisible()
  expect(today.getByText('Réussi')).toBeVisible()
  expect(today.getByText(/· toi$/)).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Voir plus d’actions' }))
  expect(await screen.findByText('Code refusé à la connexion')).toBeVisible()
  expect(screen.getByText('Raté')).toBeVisible()
  expect(screen.getByText(/· odile74$/)).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('is a table on a desktop', async () => {
  installMatchMedia(1280)
  serveJournal([adminAction()])
  const { container } = open()
  const table = within(await screen.findByRole('table', { name: 'Journal des actions' }))
  expect(table.getByRole('cell', { name: 'toi' })).toBeVisible()
  await expectNoAccessibilityViolations(container)
})

it('is narrowed by a person and a period, kept in the address', async () => {
  const user = userEvent.setup()
  const asked = serveJournal([adminAction()])
  const { router } = open()
  await screen.findByRole('option', { name: 'odile74' })
  await user.selectOptions(screen.getByRole('combobox', { name: 'Qui' }), 'odile74')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Période' }), '7 jours')

  await waitFor(() => {
    expect(asked.at(-1)?.get('actorId')).toBe('admin-2')
  })
  expect(asked.at(-1)?.get('from')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  expect(router.state.location.search).toBe('?qui=admin-2&periode=week')
})

it('says that it is narrowed when the person is not an administrator any more', async () => {
  serveJournal([adminAction()])
  open('/?qui=gone')
  await screen.findByRole('option', { name: 'odile74' })
  expect(screen.getByRole('combobox', { name: 'Qui' })).toHaveDisplayValue('Un autre compte')
})

it('says that there is nothing, and clears the filters', async () => {
  const user = userEvent.setup()
  serveJournal([])
  const { router } = open('/?periode=week')
  expect(await screen.findByText('Rien sur cette période')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Effacer les filtres' }))

  expect(router.state.location.search).toBe('')
  await waitFor(() => {
    expect(screen.queryByRole('button', { name: 'Effacer les filtres' })).not.toBeInTheDocument()
  })
})

it('says that it does not load, and asks again', async () => {
  const user = userEvent.setup()
  server.use(
    http.get(adminUrls.actions, () => problemResponse(500)),
    http.get(adminUrls.admins, () => HttpResponse.json([])),
  )
  open()
  expect(await screen.findByText('Le journal ne se charge pas.')).toBeVisible()
  serveJournal([adminAction()])
  await user.click(screen.getByRole('button', { name: 'Réessayer' }))
  expect(await screen.findByText(/Soupe de panais/)).toBeVisible()
})
