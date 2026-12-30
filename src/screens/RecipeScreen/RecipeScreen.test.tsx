import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { saveCookingStep } from '../../app/cookingProgress'
import { JUST_PUBLISHED_STATE } from '../../app/justPublished'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { readAgain } from '../../test/readAgain'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { RecipeScreen } from './RecipeScreen'

const recipeUrl = `${API_BASE_URL}/recipes/r-1`

const RECIPE = {
  id: 'r-1',
  title: 'Tarte fine aux pommes',
  introduction: { id: 'i', text: '<p>La tarte de tous les dimanches chez nous.</p>' },
  recommendations: '<p>Prépare la pâte la veille.</p>',
  author: { id: 'u-hugo', username: 'Hugo' },
  categories: [{ id: 'c-1', name: 'Dessert', categoryType: 'MAIN' }],
  tags: [
    { id: 't-1', name: 'Fruits' },
    { id: 't-2', name: 'Rapide' },
  ],
  coverPictures: [
    { mediaId: 'm-1', altText: null },
    { mediaId: 'm-2', altText: null },
  ],
  ingredientGroups: [
    {
      title: 'Pour la pâte',
      ingredients: [
        {
          ingredient: { id: 'a', name: 'farine' },
          quantity: 250,
          unit: { id: 'g', name: 'gramme', abbreviation: 'g' },
        },
        {
          ingredient: { id: 'b', name: 'beurre froid' },
          quantity: 125,
          unit: { id: 'g', name: 'gramme', abbreviation: 'g' },
          note: 'coupé en dés',
        },
        { ingredient: { id: 'c', name: 'sel' }, note: 'selon le goût' },
      ],
    },
    {
      title: 'Pour la garniture',
      ingredients: [{ ingredient: { id: 'd', name: 'pommes' }, quantity: 4, note: 'type golden' }],
    },
  ],
  steps: [
    { instruction: '<p>Préchauffe le four à 200 °C.</p>' },
    {
      instruction: '<p>Ajoute l&apos;œuf puis forme une boule.</p>',
      pictures: [{ mediaId: 'm-3', altText: 'La boule de pâte' }],
    },
    {
      instruction: '<p>Épluche les pommes.</p>',
      pictures: [
        { mediaId: 'm-4', altText: null },
        { mediaId: 'm-5', altText: null },
      ],
    },
  ],
  createdAt: '2026-10-12T12:00:00Z',
  updatedAt: '2026-10-18T12:00:00Z',
  recipeYield: null,
}

const FOR_FOUR = { ...RECIPE, recipeYield: { quantity: 4, label: 'personnes' } }
const WARNING = 'Les étapes, les temps de cuisson et la taille du moule ne sont pas adaptés.'

function serveRecipe(recipe: object = RECIPE) {
  server.use(http.get(recipeUrl, () => HttpResponse.json(recipe)))
}

function signInAs(options: Parameters<typeof fakeToken>[0] = {}) {
  expect(sessionStore.signIn(fakeToken(options))).toBe(true)
}

function renderRecipe() {
  return renderRoutes(
    [
      { path: '/recettes/:id', element: <RecipeScreen /> },
      { path: '/recettes/:id/modifier', element: <p>Page de modification</p> },
      { path: '/recettes/:id/pas-a-pas', element: <p>Page du pas à pas</p> },
      { path: '/', element: <p>Page d’accueil</p> },
    ],
    '/recettes/r-1',
  )
}

function renderJustPublished() {
  return renderRoutes(
    [
      { path: '/recettes/:id', element: <RecipeScreen /> },
      { path: '/recettes/nouvelle', element: <p>Page de création</p> },
    ],
    { pathname: '/recettes/r-1', state: JUST_PUBLISHED_STATE },
  )
}

describe('RecipeScreen', () => {
  afterEach(() => {
    removeMatchMedia()
    window.localStorage.clear()
  })

  describe('adapting the quantities', () => {
    const ingredientLines = () =>
      screen.getAllByRole('listitem').map((item) => item.textContent.replace(/\s+/g, ' ').trim())
    const card = () => screen.findByRole('group', { name: 'Adapter les quantités' })

    it('puts the setting between the title of the ingredients and their first line', async () => {
      serveRecipe()
      renderRecipe()

      const setting = await card()
      const title = screen.getByRole('heading', { level: 2, name: 'Les ingrédients' })
      const group = screen.getByRole('heading', { level: 3, name: 'Pour la pâte' })
      expect(title.compareDocumentPosition(setting)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      expect(setting.compareDocumentPosition(group)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })

    it('adapts the lines to the yield chosen, and says what is not adapted', async () => {
      serveRecipe(FOR_FOUR)
      const user = userEvent.setup()
      renderRecipe()
      await card()

      await user.click(screen.getByRole('button', { name: 'Un de plus' }))
      await user.click(screen.getByRole('button', { name: 'Un de plus' }))

      expect(ingredientLines()).toEqual(
        expect.arrayContaining([
          '375 g de farine',
          '188 g de beurre froid coupé en dés',
          'sel selon le goût',
          '6 pommes type golden',
        ]),
      )
      expect(screen.getByText('Prévue pour 4 · × 1,5')).toBeVisible()
      expect(screen.getByText(WARNING)).toBeVisible()

      await user.click(screen.getByRole('button', { name: 'Revenir à 4' }))

      expect(ingredientLines()).toContain('250 g de farine')
      expect(screen.queryByText(WARNING)).not.toBeInTheDocument()
    })

    it('offers the ratio alone for a recipe that does not say what it makes', async () => {
      serveRecipe()
      const user = userEvent.setup()
      renderRecipe()
      await card()
      expect(screen.queryByRole('group', { name: 'Adapter par' })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: '× 2' }))

      expect(ingredientLines()).toContain('500 g de farine')
      expect(screen.getByRole('button', { name: 'Revenir à × 1' })).toBeVisible()
    })

    // A recipe of its own: the hook remembers what was set since the page was loaded.
    it('brings back what was chosen for this recipe on an earlier visit, and says so', async () => {
      window.localStorage.setItem('recettes.quantities.r-kept', '{"kind":"count","count":6}')
      server.use(
        http.get(`${API_BASE_URL}/recipes/r-kept`, () =>
          HttpResponse.json({ ...FOR_FOUR, id: 'r-kept' }),
        ),
      )
      renderRoutes([{ path: '/recettes/:id', element: <RecipeScreen /> }], '/recettes/r-kept')

      expect(await screen.findByText('Réglage gardé de ta dernière visite.')).toBeVisible()
      expect(screen.getByRole('textbox', { name: 'Nombre de personnes' })).toHaveValue('6')
      expect(ingredientLines()).toContain('375 g de farine')
    })

    // The back end writes `"unit": null` for a bare count, though the contract does not say it may.
    it('reads a line whose unit is null, as the back end sends a bare count', async () => {
      serveRecipe({
        ...FOR_FOUR,
        ingredientGroups: [
          {
            title: null,
            ingredients: [
              { ingredient: { id: 'o', name: 'œufs' }, quantity: 3, unit: null, note: null },
              { ingredient: { id: 's', name: 'Sel' }, quantity: null, unit: null, note: null },
            ],
          },
        ],
      })
      renderRecipe()
      await card()

      expect(ingredientLines()).toEqual(expect.arrayContaining(['3 œufs', 'Sel']))
    })

    it('has no setting for a recipe with no ingredient to show', async () => {
      serveRecipe({ ...FOR_FOUR, ingredientGroups: [] })
      renderRecipe()
      await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })

      expect(screen.queryByRole('group', { name: 'Adapter les quantités' })).not.toBeInTheDocument()
    })

    it('has no accessibility violation once adapted', async () => {
      serveRecipe(FOR_FOUR)
      const user = userEvent.setup()
      const { container } = renderRecipe()
      await card()
      await user.click(screen.getByRole('button', { name: 'Un de plus' }))

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('the recipe', () => {
    it('shows its title, categories, tags, author and the day it was added', async () => {
      serveRecipe()
      renderRecipe()

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
      expect(screen.getByText('Dessert')).toBeVisible()
      expect(screen.getByText('Fruits')).toBeVisible()
      expect(screen.getByText('Rapide')).toBeVisible()
      expect(screen.getByText('Hugo')).toBeVisible()
      expect(screen.getByText(/ajoutée le 12 octobre 2026/)).toBeVisible()
      expect(screen.getByText('modifiée le 18 octobre 2026')).toBeVisible()
    })

    it('stays on the screen when it cannot be read again', async () => {
      serveRecipe()
      const { client } = renderRecipe()
      const title = await screen.findByRole('heading', {
        level: 1,
        name: 'Tarte fine aux pommes',
      })
      server.use(http.get(recipeUrl, () => HttpResponse.error()))

      await readAgain(client)

      expect(title).toBeVisible()
    })

    it('offers « Ajouter à une liste » to everybody, with or without steps', async () => {
      serveRecipe({ ...RECIPE, steps: [] })
      renderRecipe()

      expect(await screen.findByRole('button', { name: 'Ajouter à une liste' })).toBeVisible()
    })

    it('shows the introduction', async () => {
      serveRecipe()
      renderRecipe()

      expect(await screen.findByText('La tarte de tous les dimanches chez nous.')).toBeVisible()
    })

    it('shows the ingredients in their groups, the quantity in bold, the notes quieter', async () => {
      serveRecipe()
      renderRecipe()

      expect(
        await screen.findByRole('heading', { level: 2, name: 'Les ingrédients' }),
      ).toBeVisible()
      expect(screen.getByRole('heading', { level: 3, name: 'Pour la pâte' })).toBeVisible()
      expect(screen.getByRole('heading', { level: 3, name: 'Pour la garniture' })).toBeVisible()
      const lines = screen.getAllByRole('listitem').map((item) => item.textContent.trim())
      expect(lines).toContain('250 g de farine')
      expect(lines).toContain('125 g de beurre froid coupé en dés')
      expect(lines).toContain('sel selon le goût')
      expect(lines).toContain('4 pommes type golden')
      expect(screen.getByText('250').tagName).toBe('B')
    })

    it('shows the steps in order, each announced by its number', async () => {
      serveRecipe()
      renderRecipe()

      await screen.findByRole('heading', { level: 2, name: 'La préparation' })

      expect(
        screen
          .getAllByRole('heading', { level: 3, name: /^Étape \d$/ })
          .map((heading) => heading.textContent),
      ).toEqual(['Étape 1', 'Étape 2', 'Étape 3'])
      expect(screen.getByText('Préchauffe le four à 200 °C.')).toBeVisible()
    })

    it('keeps the steps in an ordered list, each threaded to the next and the last one to nothing', async () => {
      serveRecipe()
      renderRecipe()

      const first = await screen.findByRole('heading', { level: 3, name: 'Étape 1' })
      const list = first.closest('ol')
      const threaded = Array.from(list?.children ?? [], (item) =>
        item.querySelector('[data-thread]'),
      )

      expect(threaded.map((thread) => thread !== null)).toEqual([true, true, false])
    })

    it("shows the cook's tip in its own frame, and leaves the frame out without a tip", async () => {
      serveRecipe()
      const { unmount } = renderRecipe()
      expect(
        await screen.findByRole('complementary', { name: 'Le conseil de la cuisinière' }),
      ).toHaveTextContent('Prépare la pâte la veille.')
      unmount()

      serveRecipe({ ...RECIPE, recommendations: null })
      renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    })

    it('says there are no steps yet, and offers no way to cook, for a recipe without steps', async () => {
      serveRecipe({ ...RECIPE, steps: [] })
      renderRecipe()

      expect(await screen.findByRole('heading', { name: "Pas encore d'étapes" })).toBeVisible()
      expect(screen.queryByRole('link', { name: 'Cuisiner pas à pas' })).not.toBeInTheDocument()
    })

    it('shows no introduction line when there is none', async () => {
      serveRecipe({ ...RECIPE, introduction: undefined })
      renderRecipe()

      await screen.findByRole('heading', { level: 1 })

      expect(
        screen.queryByText('La tarte de tous les dimanches chez nous.'),
      ).not.toBeInTheDocument()
    })

    it('does not show what the library does not have: no rating, time or servings', async () => {
      serveRecipe()
      const { container } = renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(container).not.toHaveTextContent(
        /portion|personnes|difficulté|note|temps de préparation|favori/i,
      )
    })

    it('has no accessibility violation', async () => {
      serveRecipe()
      const { container } = renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('the photos', () => {
    it('shows the photos of the recipe in a carousel, with the first one in front', async () => {
      serveRecipe()
      renderRecipe()

      const gallery = await screen.findByRole('group', { name: 'Photos de la recette' })

      expect(within(gallery).getByText('1 / 2')).toBeVisible()
      expect(within(gallery).getByRole('button', { name: 'Photo suivante' })).toBeVisible()
    })

    it('shows the mascot saying there is no photo yet, for a recipe without photos', async () => {
      serveRecipe({ ...RECIPE, coverPictures: [] })
      renderRecipe()

      const gallery = await screen.findByRole('group', { name: 'Photos de la recette' })

      expect(within(gallery).queryByRole('img')).not.toBeInTheDocument()
      expect(within(gallery).queryByText(/\//)).not.toBeInTheDocument()
      expect(within(gallery).getByText('Pas encore de photo')).toBeVisible()
      expect(screen.queryByRole('link', { name: 'Ajouter une photo' })).not.toBeInTheDocument()
    })

    it('leads the author to add the photo', async () => {
      signInAs({ userId: 'u-hugo' })
      serveRecipe({ ...RECIPE, coverPictures: [] })
      renderRecipe()

      expect(await screen.findByRole('link', { name: 'Ajouter une photo' })).toHaveAttribute(
        'href',
        '/recettes/r-1/modifier',
      )
    })

    it('does not offer a photo to add to a member who is not the author', async () => {
      signInAs({ userId: 'u-other' })
      serveRecipe({ ...RECIPE, coverPictures: [] })
      renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(screen.queryByRole('link', { name: 'Ajouter une photo' })).not.toBeInTheDocument()
    })

    it('does not offer a photo to add when the recipe has one', async () => {
      signInAs({ userId: 'u-hugo' })
      serveRecipe()
      renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(screen.queryByRole('link', { name: 'Ajouter une photo' })).not.toBeInTheDocument()
    })

    it('opens a step photo at the size of the screen, and closes it', async () => {
      serveRecipe()
      renderRecipe()
      const user = userEvent.setup()

      await user.click(await screen.findByRole('button', { name: 'Agrandir la photo' }))
      const viewer = await screen.findByRole('dialog', { name: 'Photo 1 sur 1' })
      expect(within(viewer).getByRole('img', { name: 'La boule de pâte' })).toBeVisible()
      await user.keyboard('{Escape}')

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })

    it('opens the one that was touched among several, and moves between them', async () => {
      serveRecipe()
      renderRecipe()
      const user = userEvent.setup()

      await user.click(await screen.findByRole('button', { name: 'Agrandir la photo 2 sur 2' }))
      const viewer = await screen.findByRole('dialog', { name: 'Photo 2 sur 2' })
      await user.click(within(viewer).getByRole('button', { name: 'Photo suivante' }))

      expect(await screen.findByRole('dialog', { name: 'Photo 1 sur 2' })).toBeVisible()
    })
  })

  describe('cooking step by step', () => {
    it('offers « Cuisiner pas à pas », a link to the cooking page', async () => {
      serveRecipe()
      const { router } = renderRecipe()

      await userEvent.setup().click(await screen.findByRole('link', { name: 'Cuisiner pas à pas' }))

      expect(router.state.location.pathname).toBe('/recettes/r-1/pas-a-pas')
    })

    it('offers to resume where this device left the recipe', async () => {
      saveCookingStep('r-1', 2)
      serveRecipe()
      renderRecipe()

      expect(await screen.findByRole('link', { name: "Reprendre à l'étape 2" })).toHaveAttribute(
        'href',
        '/recettes/r-1/pas-a-pas',
      )
      expect(screen.queryByRole('link', { name: 'Cuisiner pas à pas' })).not.toBeInTheDocument()
    })

    it('starts over when the step kept is beyond the steps the recipe has now', async () => {
      saveCookingStep('r-1', 9)
      serveRecipe()
      renderRecipe()

      expect(await screen.findByRole('link', { name: 'Cuisiner pas à pas' })).toBeVisible()
    })
  })

  describe('for whoever is looking', () => {
    it('offers nothing to change to a visitor', async () => {
      serveRecipe()
      renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(
        screen.queryByRole('button', { name: 'Actions sur la recette' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Modifier' })).not.toBeInTheDocument()
    })

    it('offers nothing to a member who is not the author', async () => {
      signInAs({ userId: 'u-other' })
      serveRecipe()
      renderRecipe()
      await screen.findByRole('heading', { level: 1 })

      expect(
        screen.queryByRole('button', { name: 'Actions sur la recette' }),
      ).not.toBeInTheDocument()
    })

    it.each([
      ['the author', { userId: 'u-hugo' }],
      ['an administrator', { userId: 'u-other', roles: ['USER', 'ADMIN'] }],
    ])(
      'gives %s a menu with « Modifier » and « Supprimer » over the photo',
      async (_who, token) => {
        signInAs(token)
        serveRecipe()
        renderRecipe()
        const user = userEvent.setup()

        await user.click(await screen.findByRole('button', { name: 'Actions sur la recette' }))

        expect(await screen.findByRole('menuitem', { name: 'Modifier' })).toHaveAttribute(
          'href',
          '/recettes/r-1/modifier',
        )
        expect(screen.getByRole('menuitem', { name: 'Supprimer' })).toBeVisible()
      },
    )

    it('shows the author two buttons beside the title on a desktop, and no menu', async () => {
      installMatchMedia(1280)
      signInAs({ userId: 'u-hugo' })
      serveRecipe()
      renderRecipe()

      expect(await screen.findByRole('link', { name: 'Modifier' })).toHaveAttribute(
        'href',
        '/recettes/r-1/modifier',
      )
      expect(screen.getByRole('button', { name: 'Supprimer' })).toBeVisible()
      expect(
        screen.queryByRole('button', { name: 'Actions sur la recette' }),
      ).not.toBeInTheDocument()
    })
  })

  describe('deleting', () => {
    async function askToDelete() {
      signInAs({ userId: 'u-hugo' })
      const user = userEvent.setup()
      await user.click(await screen.findByRole('button', { name: 'Actions sur la recette' }))
      await user.click(await screen.findByRole('menuitem', { name: 'Supprimer' }))
      return {
        user,
        dialog: await screen.findByRole('alertdialog', { name: 'Supprimer cette recette ?' }),
      }
    }

    it('asks first, naming the recipe, with « Annuler » in focus', async () => {
      serveRecipe()
      renderRecipe()

      const { dialog } = await askToDelete()

      expect(
        within(dialog).getByText(/« Tarte fine aux pommes » sera supprimée pour toujours/),
      ).toBeVisible()
      expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus()
    })

    it('deletes nothing when the question is answered « Annuler »', async () => {
      let deleted = false
      serveRecipe()
      server.use(
        http.delete(recipeUrl, () => {
          deleted = true
          return new HttpResponse(null, { status: 204 })
        }),
      )
      renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Annuler' }))

      await waitFor(() => {
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
      })
      expect(deleted).toBe(false)
    })

    it('deletes the recipe once confirmed and leaves for the home page', async () => {
      serveRecipe()
      server.use(http.delete(recipeUrl, () => new HttpResponse(null, { status: 204 })))
      const { router } = renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/')
      })
    })

    it('keeps the question up, busy, while the request is on its way', async () => {
      serveRecipe()
      server.use(
        http.delete(recipeUrl, async () => {
          await delay('infinite')
          return new HttpResponse(null, { status: 204 })
        }),
      )
      renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))

      expect(screen.getByRole('alertdialog')).toBeVisible()
      expect(within(dialog).getByRole('button', { name: /Supprimer la recette/ })).toHaveAttribute(
        'aria-busy',
        'true',
      )
      expect(within(dialog).getByRole('button', { name: 'Annuler' })).toBeDisabled()
    })

    it('counts a recipe that is already gone as deleted', async () => {
      serveRecipe()
      server.use(http.delete(recipeUrl, () => problemResponse(404)))
      const { router } = renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/')
      })
    })

    it('says deleting was impossible, keeps the page, and tries again on demand', async () => {
      let answers = 0
      serveRecipe()
      server.use(
        http.delete(recipeUrl, () => {
          answers += 1
          return answers === 1 ? problemResponse(500) : new HttpResponse(null, { status: 204 })
        }),
      )
      const { router } = renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Suppression impossible.')
      expect(alert).toHaveTextContent('Le serveur a rencontré un problème.')
      expect(screen.getByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })).toBeVisible()
      await user.click(within(alert).getByRole('button', { name: 'Réessayer' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/')
      })
    })

    it('says so when the author is no longer allowed to delete (403)', async () => {
      serveRecipe()
      server.use(http.delete(recipeUrl, () => problemResponse(403)))
      renderRecipe()
      const { user, dialog } = await askToDelete()

      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "Tu n'as pas le droit de faire cette action.",
      )
    })
  })

  describe('somebody else’s recipe, for an administrator', () => {
    const codeOf = (request: Request) => request.headers.get('X-Two-Factor-Code')

    async function confirmDeletion() {
      signInAs({ userId: 'u-admin', roles: ['USER', 'ADMIN'] })
      const user = userEvent.setup()
      const { router } = renderRecipe()
      await user.click(await screen.findByRole('button', { name: 'Actions sur la recette' }))
      await user.click(await screen.findByRole('menuitem', { name: 'Supprimer' }))
      const dialog = await screen.findByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Supprimer la recette' }))
      return { user, router }
    }

    it('asks for a code when the server wants one, says a wrong one, then deletes', async () => {
      const codes: (string | null)[] = []
      serveRecipe()
      server.use(
        http.delete(recipeUrl, ({ request }) => {
          codes.push(codeOf(request))
          if (codeOf(request) === null) return typedProblemResponse(403, 'two-factor-code-required')
          return codeOf(request) === '111111'
            ? typedProblemResponse(403, 'two-factor-code-invalid')
            : new HttpResponse(null, { status: 204 })
        }),
      )
      const { user, router } = await confirmDeletion()

      const sheet = await screen.findByRole('dialog', { name: 'Un code pour confirmer' })
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
      expect(within(sheet).queryByText(/code de secours/)).not.toBeInTheDocument()
      await user.type(within(sheet).getByRole('textbox'), '111111')
      await user.click(within(sheet).getByRole('button', { name: 'Supprimer la recette' }))
      expect(await within(sheet).findByText(/Ce code ne marche pas/)).toBeVisible()

      await user.clear(within(sheet).getByRole('textbox'))
      await user.type(within(sheet).getByRole('textbox'), '222222')
      await user.click(within(sheet).getByRole('button', { name: 'Supprimer la recette' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/')
      })
      expect(codes).toEqual([null, '111111', '222222'])
    })

    it('deletes nothing when the code is given up', async () => {
      let sent = 0
      serveRecipe()
      server.use(
        http.delete(recipeUrl, () => {
          sent += 1
          return typedProblemResponse(403, 'two-factor-code-required')
        }),
      )
      const { user } = await confirmDeletion()

      const sheet = await screen.findByRole('dialog', { name: 'Un code pour confirmer' })
      await user.click(within(sheet).getByRole('button', { name: 'Annuler' }))

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
      expect(sent).toBe(1)
      expect(screen.getByRole('heading', { name: 'Tarte fine aux pommes' })).toBeVisible()
    })

    it('sends an administrator without a second factor to protect the account first', async () => {
      serveRecipe()
      server.use(
        http.delete(recipeUrl, () => typedProblemResponse(403, 'two-factor-setup-required')),
      )
      await confirmDeletion()

      expect(await screen.findByText(/Protège d’abord ton compte/)).toBeVisible()
    })
  })

  describe('a hidden recipe', () => {
    const HIDDEN = { ...RECIPE, hiddenAt: '2026-12-28T10:00:00Z' }

    function serveHidden() {
      const readers: (string | null)[] = []
      serveRecipe(HIDDEN)
      server.use(
        http.get(`${API_BASE_URL}/media/:id`, ({ request }) => {
          readers.push(request.headers.get('Authorization'))
          return new HttpResponse('photo', { headers: { 'Content-Type': 'image/jpeg' } })
        }),
      )
      return readers
    }

    it('tells its author who hid it and when, and reads its photos with the token', async () => {
      const readers = serveHidden()
      signInAs({ userId: 'u-hugo' })
      renderRecipe()

      expect(
        await screen.findByText(
          /^Masquée par l’admin le 28 déc\. 2026\. Les autres membres ne la voient plus\.$/,
        ),
      ).toBeVisible()
      const sources = [...document.querySelectorAll('img')].map((image) => image.src)
      expect(sources.length).toBeGreaterThan(0)
      expect(sources.every((source) => source.startsWith('blob:'))).toBe(true)
      expect(readers.every((header) => header?.startsWith('Bearer '))).toBe(true)
    })

    it('tells an administrator that the author still sees it', async () => {
      serveHidden()
      signInAs({ userId: 'u-admin', roles: ['USER', 'ADMIN'] })
      renderRecipe()

      expect(await screen.findByText(/^Masquée le 28 déc\. 2026\. Son auteur/)).toBeVisible()
      await expectNoAccessibilityViolations(document.body)
    })

    it('shows the recipe without a photo that cannot be read', async () => {
      serveRecipe(HIDDEN)
      server.use(http.get(`${API_BASE_URL}/media/:id`, () => problemResponse(404)))
      signInAs({ userId: 'u-hugo' })
      renderRecipe()

      expect(await screen.findByRole('heading', { name: 'Tarte fine aux pommes' })).toBeVisible()
    })

    it('says nothing of the kind on a recipe everybody sees', async () => {
      serveRecipe()
      signInAs({ userId: 'u-hugo' })
      renderRecipe()

      await screen.findByRole('heading', { name: 'Tarte fine aux pommes' })
      expect(screen.queryByText(/Masquée/)).not.toBeInTheDocument()
    })
  })

  describe('the states', () => {
    it('shows a skeleton of the page while it loads, announced once', async () => {
      server.use(
        http.get(recipeUrl, async () => {
          await delay('infinite')
          return HttpResponse.json({})
        }),
      )
      renderRecipe()

      expect(await screen.findByText('Chargement de la recette…')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Retour aux recettes' })).toBeEnabled()
    })

    it('says the recipe does not exist, and offers the way back to the recipes', async () => {
      server.use(http.get(recipeUrl, () => problemResponse(404)))
      renderRecipe()

      expect(
        await screen.findByRole('heading', {
          level: 1,
          name: "Cette recette n'existe pas ou a été supprimée",
        }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: 'Retour aux recettes' })).toHaveAttribute('href', '/')
    })

    it('says there is no connection, and tries again on demand', async () => {
      let up = false
      server.use(http.get(recipeUrl, () => (up ? HttpResponse.json(RECIPE) : HttpResponse.error())))
      renderRecipe()
      const user = userEvent.setup()

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Je fais une petite sieste' }),
      ).toBeVisible()
      up = true
      await user.click(screen.getByRole('button', { name: 'Réessayer' }))

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
    })

    it.each([
      [400, {}, 'Certaines informations ne sont pas valides. Vérifie ta saisie, puis réessaie.'],
      [500, {}, 'Le serveur a rencontré un problème. Réessaie dans un moment.'],
      [503, { 'Retry-After': '30' }, 'Le serveur est très sollicité. Réessaie dans 30 secondes.'],
    ])('answers a %i with the sentence of its cause', async (status, headers, sentence) => {
      server.use(http.get(recipeUrl, () => problemResponse(status, 'detail', headers)))
      renderRecipe()

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Impossible de charger cette recette')
      expect(alert).toHaveTextContent(sentence)
    })

    it('shows an error for a recipe the API answers without an id or a title', async () => {
      serveRecipe({ steps: [] })
      renderRecipe()

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "Quelque chose s'est mal passé. Réessaie.",
      )
    })

    it('has no accessibility violation for a missing recipe or a failure', async () => {
      server.use(http.get(recipeUrl, () => problemResponse(404)))
      const missing = renderRecipe()
      await screen.findByRole('heading', { level: 1 })
      await expectNoAccessibilityViolations(missing.container)
      missing.unmount()

      server.use(http.get(recipeUrl, () => HttpResponse.error()))
      const failed = renderRecipe()
      await screen.findByRole('alert')
      await expectNoAccessibilityViolations(failed.container)
    })
  })

  describe('a recipe that was just created', () => {
    it('is celebrated by the mascot, with the two things to do next', async () => {
      serveRecipe()
      renderJustPublished()

      const dialog = await screen.findByRole('alertdialog', { name: 'Ta recette est publiée !' })

      expect(dialog).toHaveAccessibleDescription('Toute la famille peut la lire et la cuisiner.')
      expect(within(dialog).getByRole('button', { name: 'Voir la recette' })).toHaveFocus()
      expect(
        within(dialog).getByRole('link', { name: 'Écrire une autre recette' }),
      ).toHaveAttribute('href', '/recettes/nouvelle')
    })

    it('goes back to the recipe, and does not celebrate again, when the recipe is seen', async () => {
      serveRecipe()
      const { router } = renderJustPublished()
      const user = userEvent.setup()
      await screen.findByRole('alertdialog')

      await user.click(screen.getByRole('button', { name: 'Voir la recette' }))

      await waitFor(() => {
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
      })
      expect(router.state.location.state).toBeNull()
      expect(router.state.historyAction).toBe('REPLACE')
      expect(screen.getByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })).toBeVisible()
    })

    it('leads to a new recipe when another is to be written', async () => {
      serveRecipe()
      const { router } = renderJustPublished()

      await userEvent
        .setup()
        .click(await screen.findByRole('link', { name: 'Écrire une autre recette' }))

      expect(router.state.location.pathname).toBe('/recettes/nouvelle')
    })

    it('does not celebrate again when the way back leads to it', async () => {
      serveRecipe()
      const { router } = renderJustPublished()
      await userEvent
        .setup()
        .click(await screen.findByRole('link', { name: 'Écrire une autre recette' }))
      expect(router.state.location.pathname).toBe('/recettes/nouvelle')

      await act(() => router.navigate(-1))

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })

    it('is not celebrated on an ordinary visit', async () => {
      serveRecipe()
      renderRecipe()
      await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })

      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })

    it('has no accessibility violation while it celebrates', async () => {
      serveRecipe()
      renderJustPublished()
      await screen.findByRole('alertdialog')

      await expectNoAccessibilityViolations(document.body)
    })
  })

  describe('the way back', () => {
    it('goes to the home page when the recipe is the first page of the visit', async () => {
      serveRecipe()
      const { router } = renderRecipe()
      // The button of the skeleton is replaced by the one over the photo: wait for the page.
      await screen.findByRole('heading', { level: 1 })

      await userEvent.setup().click(screen.getByRole('button', { name: 'Retour aux recettes' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/')
      })
    })

    it('goes back to the page the visitor came from', async () => {
      serveRecipe()
      const { router } = renderRecipe()
      await screen.findByRole('heading', { level: 1 })
      await router.navigate('/')
      await router.navigate('/recettes/r-1')
      const user = userEvent.setup()

      await user.click(await screen.findByRole('button', { name: 'Retour aux recettes' }))

      expect(router.state.location.pathname).toBe('/')
    })
  })
})
