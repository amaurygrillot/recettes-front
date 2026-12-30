import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import type { VisitCounting } from '../../api/statistics'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import {
  adminUrls,
  comparedPeriodOf,
  COUNTED,
  everyDay,
  NEVER_COUNTED,
  signInAsAdmin,
} from '../../test/fakeAdmin'
import { PROTECTED, twoFactorStatusHandler } from '../../test/fakeTwoFactor'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminRecipeScreen } from './AdminRecipeScreen'

const CODE = '482913'
const recipeUrl = `${API_BASE_URL}/recipes/:id`

function siteVisitsHandler(counting: VisitCounting) {
  return http.get(adminUrls.visits, ({ request }) => {
    const period = comparedPeriodOf(request)
    return HttpResponse.json({ period, counting, visits: everyDay(period, 1, 1) })
  })
}

/** The back end with one recipe, and the codes its deletion came with. */
function serveRecipe(changes: object = {}) {
  let recipe: object = {
    id: 'gratin',
    title: 'Gratin de courge',
    author: { id: 'a', username: 'odile74' },
    ingredientGroups: [{ ingredients: [{ quantity: 1, ingredient: { name: 'courge' } }] }],
    steps: [{ instruction: '<p>Coupe et fais cuire.</p>' }],
    ...changes,
  }
  const codes: (string | null)[] = []
  const done = () => new HttpResponse(null, { status: 204 })
  server.use(
    twoFactorStatusHandler(PROTECTED),
    siteVisitsHandler(COUNTED),
    http.get(adminUrls.recipe, () => HttpResponse.json({ recipe, listCount: 4, recentVisits: 96 })),
    http.put(adminUrls.hiding, () => {
      recipe = { ...recipe, hiddenAt: '2026-12-28T10:00:00Z' }
      return done()
    }),
    http.delete(adminUrls.hiding, () => {
      recipe = { ...recipe, hiddenAt: undefined }
      return done()
    }),
    http.delete(recipeUrl, ({ request }) => {
      codes.push(request.headers.get('X-Two-Factor-Code'))
      return done()
    }),
  )
  return codes
}

function open() {
  // The bar of a phone lives in the frame of the administration: here the buttons are in the page.
  installMatchMedia(1280)
  return renderRoutes(
    [
      {
        element: (
          <ToastsProvider>
            <Outlet />
          </ToastsProvider>
        ),
        children: [
          { path: '/admin/recettes/:id', element: <AdminRecipeScreen /> },
          { path: '*', element: <p>Ailleurs</p> },
        ],
      },
    ],
    '/admin/recettes/gratin',
  )
}

type User = ReturnType<typeof userEvent.setup>
const sheet = () => within(screen.getByRole('dialog'))
async function askToDelete(user: User) {
  await user.click(await screen.findByRole('button', { name: 'Supprimer' }))
  await user.type(
    sheet().getByLabelText('Tape « Gratin de courge » pour confirmer'),
    'Gratin de courge',
  )
}
const confirmDeletion = (user: User) =>
  user.click(sheet().getByRole('button', { name: 'Supprimer la recette' }))

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

it('shows the recipe to read, without what a member does with it', async () => {
  serveRecipe()
  const { container } = open()
  expect(await screen.findByRole('heading', { level: 1, name: 'Gratin de courge' })).toBeVisible()
  expect(screen.getByText('Coupe et fais cuire.')).toBeVisible()
  expect(screen.queryByRole('link', { name: /Cuisiner|Modifier/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /liste/ })).not.toBeInTheDocument()
  await expectNoAccessibilityViolations(container)
})

it('says how often it is opened, only where the visits are counted', async () => {
  serveRecipe()
  const { unmount } = open()
  expect(
    await screen.findByRole('link', { name: /96 visites.*30 derniers jours/ }),
  ).toHaveAttribute('href', '/admin/visites/gratin')
  unmount()
  server.use(siteVisitsHandler(NEVER_COUNTED))
  open()
  expect(await screen.findByRole('heading', { level: 1 })).toBeVisible()
  expect(screen.queryByText(/visites/)).not.toBeInTheDocument()
})

it('hides it, then shows it again, each with one press', async () => {
  const user = userEvent.setup()
  serveRecipe()
  open()
  await user.click(await screen.findByRole('button', { name: 'Masquer' }))
  expect(
    await screen.findByText(/Masquée le 28 déc. 2026. Son auteur la voit encore/),
  ).toBeVisible()
  expect(screen.getByText('« Gratin de courge » est masquée.')).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'Remontrer' }))
  expect(await screen.findByRole('button', { name: 'Masquer' })).toBeVisible()
  expect(screen.queryByText(/Masquée le/)).not.toBeInTheDocument()
})

it('deletes it with its title and a code, after recalling that hiding is enough', async () => {
  const user = userEvent.setup()
  const codes = serveRecipe()
  const { container, router } = open()
  await askToDelete(user)
  expect(sheet().getByText('4 listes')).toBeVisible()
  expect(sheet().getByText(/choisis « Masquer »/)).toBeVisible()
  expect(sheet().getByRole('button', { name: 'Supprimer la recette' })).toBeDisabled()
  await expectNoAccessibilityViolations(container)
  await user.type(sheet().getByLabelText('Code de ton application'), CODE)
  await confirmDeletion(user)

  expect(await screen.findByText('« Gratin de courge » est supprimée.')).toBeVisible()
  expect(router.state.location.pathname).toBe('/admin/recettes')
  expect(codes).toEqual([CODE])
})

it('asks for no code from an administrator who has none: the server takes it', async () => {
  const user = userEvent.setup()
  const codes = serveRecipe()
  server.use(twoFactorStatusHandler())
  open()
  await askToDelete(user)
  await waitFor(() => {
    expect(sheet().queryByLabelText('Code de ton application')).not.toBeInTheDocument()
  })
  await confirmDeletion(user)
  expect(await screen.findByText('« Gratin de courge » est supprimée.')).toBeVisible()
  expect(codes).toEqual([null])
})

it('asks for a code after all when the account was protected meanwhile', async () => {
  const user = userEvent.setup()
  serveRecipe()
  server.use(
    twoFactorStatusHandler(),
    http.delete(recipeUrl, () => {
      server.use(twoFactorStatusHandler(PROTECTED))
      return typedProblemResponse(403, 'two-factor-code-required')
    }),
  )
  open()
  await askToDelete(user)
  await waitFor(() => {
    expect(sheet().queryByLabelText('Code de ton application')).not.toBeInTheDocument()
  })
  await confirmDeletion(user)
  expect(await sheet().findByLabelText('Code de ton application')).toBeVisible()
  expect(sheet().getByText(/Il faut maintenant un code/)).toBeVisible()
  expect(sheet().getByLabelText('Tape « Gratin de courge » pour confirmer')).toHaveValue(
    'Gratin de courge',
  )
})

it('takes the title with straight apostrophes and other spaces', async () => {
  const user = userEvent.setup()
  serveRecipe({ title: 'Tarte à l’ail\u00a0!' })
  open()
  await user.click(await screen.findByRole('button', { name: 'Supprimer' }))
  await user.type(sheet().getByLabelText(/^Tape/), "Tarte à l'ail !")
  await user.type(sheet().getByLabelText('Code de ton application'), CODE)
  expect(sheet().getByRole('button', { name: 'Supprimer la recette' })).toBeEnabled()
})

it('stays on the screen while the pictures of a recipe just hidden are read again', async () => {
  const user = userEvent.setup()
  serveRecipe({ coverPictures: [{ mediaId: 'm-1' }] })
  server.use(http.get(`${API_BASE_URL}/media/:id`, () => new Promise<never>(() => undefined)))
  open()
  await user.click(await screen.findByRole('button', { name: 'Masquer' }))
  expect(await screen.findByRole('button', { name: 'Remontrer' })).toBeVisible()
  expect(screen.getByText('Coupe et fais cuire.')).toBeVisible()
})

it('keeps the sheet when the code is refused', async () => {
  const user = userEvent.setup()
  serveRecipe()
  server.use(http.delete(recipeUrl, () => typedProblemResponse(403, 'two-factor-code-invalid')))
  open()
  await askToDelete(user)
  await user.type(sheet().getByLabelText('Code de ton application'), CODE)
  await confirmDeletion(user)
  await waitFor(() => {
    expect(sheet().getByLabelText('Code de ton application')).toBeInvalid()
  })
})

it('says that it was deleted meanwhile, and leads back to the list', async () => {
  const user = userEvent.setup()
  serveRecipe()
  open()
  const hide = await screen.findByRole('button', { name: 'Masquer' })
  server.use(
    http.get(adminUrls.recipe, () => problemResponse(404)),
    http.put(adminUrls.hiding, () => problemResponse(404)),
  )
  await user.click(hide)
  expect(await screen.findByText(/Cette recette n’existe plus/)).toBeVisible()
  expect(screen.getByRole('link', { name: 'Retour aux recettes' })).toHaveAttribute(
    'href',
    '/admin/recettes',
  )
})

it('says that it could not be hidden', async () => {
  const user = userEvent.setup()
  serveRecipe()
  server.use(http.put(adminUrls.hiding, () => problemResponse(500)))
  open()
  await user.click(await screen.findByRole('button', { name: 'Masquer' }))
  expect(await screen.findByText('La recette n’a pas été masquée.')).toBeVisible()
})
