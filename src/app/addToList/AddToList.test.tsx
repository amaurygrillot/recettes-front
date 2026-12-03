import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { flushSync } from 'react-dom'
import { Outlet } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import type { RecipeCardModel } from '../../components/RecipeCard/RecipeCard'
import { aList } from '../../test/fakeLists'
import { fakeToken } from '../../test/fakeToken'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { LoginScreen } from '../../screens/LoginScreen/LoginScreen'
import { MEMBER, problemConflict, signInAsMember, useListsBackend } from '../listsBackend.testkit'
import { RootLayout } from '../RootLayout'
import { ListableRecipeCard } from './ListableRecipeCard'

const url = (path: string) => `${API_BASE_URL}${path}`
const ENTRY = url('/lists/:id/recipes/:recipeId')

const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 3 })
const BBQ = aList({ id: 'l-bbq', name: 'Barbecue', emoji: '🍖', recipeCount: 0 })
const MAMIE = aList({ id: 'l-mamie', name: 'Recettes de mamie', emoji: '👵', recipeCount: 200 })

const card = (id: string, title: string): RecipeCardModel => ({
  id,
  path: `/recettes/${id}`,
  title,
  coverUrls: [],
  categories: [],
  tags: [],
  hiddenTagCount: 0,
  author: undefined,
  createdAt: undefined,
})

function Page() {
  return (
    <main>
      <h1 tabIndex={-1}>Accueil</h1>
      {/* « Recette 1 » is in « Noël » (the first three of the library are). */}
      <ListableRecipeCard recipe={card('r-1', 'Tarte')} />
      <ListableRecipeCard recipe={card('r-9', 'Bûche')} />
    </main>
  )
}

function renderPage(path = '/') {
  return renderRoutes(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: <Outlet />,
            children: [
              { path: '/', element: <Page /> },
              { path: '/connexion', element: <LoginScreen /> },
              { path: '/ailleurs', element: <p>Ailleurs</p> },
            ],
          },
        ],
      },
    ],
    path,
  )
}

const cardButton = (title = 'Tarte') =>
  screen.getByRole('button', { name: `Ajouter ${title} à une liste` })
const sheet = () => screen.findByRole('dialog', { name: 'Ajouter à une liste' })
const box = (name: string) => screen.findByRole('checkbox', { name })

async function openSheet(title = 'Tarte') {
  const user = userEvent.setup()
  const view = renderPage()
  await user.click(cardButton(title))
  await sheet()
  return { user, ...view }
}

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('« Ajouter à une liste »: the boxes', () => {
  it('shows the lists by name with their counts, ticked where the recipe is, under its title', async () => {
    useListsBackend([NOEL, BBQ])
    await openSheet()

    expect(await box('Noël, 3 recettes')).toBeChecked()
    expect(await box('Barbecue, aucune recette')).not.toBeChecked()
    expect(within(await sheet()).getByText('Tarte')).toBeVisible()
  })

  it('files at once, says it, and gives the focus back to the button when closed', async () => {
    const backend = useListsBackend([NOEL, BBQ])
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))

    expect(await box('Barbecue, 1 recette')).toBeChecked()
    expect(screen.getByText('Tarte ajoutée à Barbecue.')).toBeInTheDocument()
    await user.click(await box('Noël, 3 recettes'))
    expect(await box('Noël, 2 recettes')).not.toBeChecked()
    expect(screen.getByText('Tarte retirée de Noël.')).toBeInTheDocument()
    expect(backend.added).toEqual(['l-bbq/r-1'])
    expect(backend.removed).toEqual(['l-noel/r-1'])
    await user.click(screen.getByRole('button', { name: 'Terminé' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(cardButton()).toHaveFocus()
  })

  it('keeps the box busy until the answer, and sends the change once', async () => {
    useListsBackend([BBQ])
    let requests = 0
    server.use(
      http.put(ENTRY, async () => {
        requests += 1
        await delay(150)
      }),
    )
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))
    const busy = await box('Barbecue, aucune recette')
    expect(busy).toHaveAttribute('aria-busy', 'true')
    await user.click(busy)

    expect(await box('Barbecue, 1 recette')).toBeChecked()
    expect(requests).toBe(1)
  })

  it('greys a full list that does not hold the recipe', async () => {
    useListsBackend([MAMIE])
    server.use(
      http.get(url('/lists'), () => HttpResponse.json([{ ...MAMIE, containsRecipe: false }])),
    )
    await openSheet()

    const full = await box('Recettes de mamie, 200 recettes, liste pleine')
    expect(full).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('200 recettes · Liste pleine')).toBeVisible()
  })

  it('moves from a box to the next with the arrows', async () => {
    useListsBackend([NOEL, BBQ])
    const { user } = await openSheet()
    const first = await box('Barbecue, aucune recette')

    act(() => {
      first.focus()
    })
    await user.keyboard('{ArrowDown}')
    expect(await box('Noël, 3 recettes')).toHaveFocus()
    await user.keyboard('{ArrowUp}')

    expect(first).toHaveFocus()
  })

  it.each([
    [
      'put in',
      'Barbecue, aucune recette',
      'Pas ajoutée à Barbecue : impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    ],
    [
      'taken out',
      'Noël, 3 recettes',
      'Pas retirée de Noël : impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    ],
  ])('says under the row why it could not be %s, and keeps the box', async (_name, row, words) => {
    useListsBackend([NOEL, BBQ])
    server.use(
      http.put(ENTRY, () => HttpResponse.error()),
      http.delete(ENTRY, () => problemResponse(500)),
    )
    const { user } = await openSheet()
    const checked = (await box(row)).matches(':checked')

    await user.click(await box(row))

    expect(await screen.findByRole('alert')).toHaveTextContent(words)
    expect((await box(row)).matches(':checked')).toBe(checked)
  })

  it('greys a list another screen filled up, and says so', async () => {
    useListsBackend([BBQ])
    server.use(
      http.put(ENTRY, () => {
        // From now on the back end counts it full too: the rows are read again after the refusal.
        server.use(
          http.get(url('/lists'), () =>
            HttpResponse.json([{ ...BBQ, recipeCount: 200, containsRecipe: false }]),
          ),
        )
        return problemConflict('recipe-list-full')
      }),
    )
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Barbecue est pleine : 200 recettes au plus. Cette recette n’y est pas.',
    )
    expect(await box('Barbecue, 200 recettes, liste pleine')).not.toBeChecked()
  })

  it('takes a list that is gone out of the rows, and says it above them', async () => {
    const backend = useListsBackend([NOEL, BBQ])
    const { user } = await openSheet()
    await box('Noël, 3 recettes')
    backend.lists = [BBQ]

    await user.click(await box('Noël, 3 recettes'))

    // Shown above the rows, and announced.
    expect(await screen.findAllByText('La liste « Noël » n’existe plus.')).toHaveLength(2)
    expect(screen.queryByRole('checkbox', { name: /Noël/ })).not.toBeInTheDocument()
  })

  it('says a recipe is gone once, though the rows say it too', async () => {
    useListsBackend([BBQ])
    server.use(
      http.put(ENTRY, () => {
        // The recipe is gone for the rows as well, which are read again after the refusal.
        server.use(http.get(url('/lists'), () => problemResponse(404)))
        return problemResponse(404)
      }),
    )
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))
    await screen.findByText('Cette recette n’existe plus.')
    await act(() => delay(100))

    expect(screen.getAllByText('Cette recette n’existe plus.')).toHaveLength(1)
  })

  it('closes and says the recipe is gone when it was deleted meanwhile', async () => {
    useListsBackend([BBQ])
    server.use(http.put(ENTRY, () => problemResponse(404)))
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))

    expect(await screen.findByText('Cette recette n’existe plus.')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('« Ajouter à une liste »: an answer that comes after the sheet has closed', () => {
  const closeAtOnce = async (row: string) => {
    const { user } = await openSheet()
    await user.click(await box(row))
    await user.click(screen.getByRole('button', { name: 'Terminé' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    return user
  }

  it('says what did not go through', async () => {
    useListsBackend([BBQ])
    server.use(
      http.put(ENTRY, async () => {
        await delay(150)
        return HttpResponse.error()
      }),
    )

    await closeAtOnce('Barbecue, aucune recette')

    expect(await screen.findByRole('alert')).toHaveTextContent('Pas ajoutée à Barbecue')
  })

  it('does not close the sheet of another recipe, though it finds its own gone', async () => {
    useListsBackend([BBQ])
    server.use(
      http.put(ENTRY, async () => {
        await delay(300)
        return problemResponse(404)
      }),
    )
    const user = await closeAtOnce('Barbecue, aucune recette')

    await user.click(cardButton('Bûche'))
    await sheet()

    expect(await screen.findByText('Cette recette n’existe plus.')).toBeVisible()
    expect(screen.getByRole('dialog')).toBeVisible()
  })

  it('names the list in what it says late, whatever the server asked', async () => {
    useListsBackend([BBQ])
    server.use(
      http.put(ENTRY, async () => {
        await delay(150)
        return problemResponse(429, 'Wait', { 'Retry-After': '12' })
      }),
    )

    await closeAtOnce('Barbecue, aucune recette')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Pas ajoutée à Barbecue. Tu vas un peu vite. Réessaie dans 12 secondes.',
    )
  })

  it('comes back to the sheet when the session turns out to have ended', async () => {
    useListsBackend([BBQ])
    let first = true
    server.use(
      http.put(ENTRY, async () => {
        if (!first) return
        first = false
        await delay(150)
        return problemResponse(401)
      }),
    )
    await closeAtOnce('Barbecue, aucune recette')
    await screen.findByRole('alertdialog')

    act(() => {
      sessionStore.signOut()
    })
    act(() => {
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })

    expect(await box('Barbecue, aucune recette')).not.toBeChecked()
    expect(await screen.findByText('Reconnecté. Touche de nouveau la case.')).toBeVisible()
  })

  it('closes with the page when « back » is used', async () => {
    useListsBackend([BBQ])
    const user = userEvent.setup()
    const { router } = renderPage('/ailleurs')
    await act(() => router.navigate('/'))
    await user.click(cardButton())
    await sheet()

    await act(() => router.navigate(-1))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each([
    [429, 'Tu vas un peu vite. Réessaie dans 12 secondes.'],
    [503, 'Le serveur est très sollicité. Réessaie dans 12 secondes.'],
  ])('says under the row how long a %i asks to wait', async (status, words) => {
    useListsBackend([BBQ])
    server.use(http.put(ENTRY, () => problemResponse(status, 'Wait', { 'Retry-After': '12' })))
    const { user } = await openSheet()

    await user.click(await box('Barbecue, aucune recette'))

    expect(await screen.findByRole('alert')).toHaveTextContent(words)
  })

  it('says in the form that fifty lists were reached meanwhile, with the way back only', async () => {
    const backend = useListsBackend([BBQ])
    server.use(
      http.post(url('/lists'), () => {
        backend.lists = Array.from({ length: 50 }, (_unused, rank) =>
          aList({ id: `l-${rank.toString()}`, name: `Liste ${rank.toString()}` }),
        )
        return problemConflict('too-many-recipe-lists')
      }),
    )
    const { user } = await openSheet()
    await box('Barbecue, aucune recette')
    await user.click(screen.getByRole('button', { name: 'Nouvelle liste' }))

    await user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), 'Gâteaux')
    await user.click(screen.getByRole('button', { name: 'Créer et ajouter' }))

    expect(await screen.findByText(/Tu as atteint la limite de 50 listes/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Créer et ajouter' })).not.toBeInTheDocument()
    // The rows were read again: they hold the fifty, and say so in place of « Nouvelle liste » (L14).
    await user.click(screen.getByRole('button', { name: 'Retour à tes listes' }))
    expect(await box('Liste 0, aucune recette')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Nouvelle liste' })).not.toBeInTheDocument()
  })
})

describe('« Ajouter à une liste »: its states', () => {
  it('announces the wait', async () => {
    server.use(
      http.get(url('/lists'), async () => {
        await delay(600)
        return HttpResponse.json([])
      }),
    )
    await openSheet()

    expect(await screen.findByText('Chargement de tes listes…')).toBeInTheDocument()
  })

  it.each([
    ['a lost connection', () => HttpResponse.error(), 'Pas de connexion pour le moment'],
    ['a server error', () => problemResponse(500), 'Impossible de charger tes listes'],
  ])('says so after %s, and tries again', async (_name, answer, title) => {
    server.use(http.get(url('/lists'), answer))
    const { user } = await openSheet()
    expect(await screen.findByText(title)).toBeVisible()

    useListsBackend([BBQ])
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await box('Barbecue, aucune recette')).toBeVisible()
  })

  it('offers only « Nouvelle liste » when there is none', async () => {
    useListsBackend([])
    await openSheet()

    expect(await screen.findByText('Aucune liste pour l’instant')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Nouvelle liste' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
  })

  it('says why no list can be made once there are fifty', async () => {
    useListsBackend(
      Array.from({ length: 50 }, (_unused, rank) =>
        aList({ id: `l-${rank.toString()}`, name: `Liste ${rank.toString()}` }),
      ),
    )
    await openSheet()

    expect(
      await screen.findByText(
        'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
      ),
    ).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Nouvelle liste' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Terminé' })).toBeVisible()
  })
})

describe('« Ajouter à une liste »: « Nouvelle liste »', () => {
  async function openForm() {
    const view = await openSheet()
    await box('Barbecue, aucune recette')
    await view.user.click(screen.getByRole('button', { name: 'Nouvelle liste' }))
    return view
  }

  it('takes the place of the boxes in the same sheet, with a way back', async () => {
    useListsBackend([BBQ])
    const { user } = await openForm()

    expect(screen.getByRole('dialog', { name: 'Nouvelle liste' })).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Nom de la liste' })).toHaveFocus()
    expect(screen.getByText('La recette y sera ajoutée tout de suite.')).toBeVisible()
    expect(
      screen.getByText('Tu pourras ajouter une photo plus tard, en modifiant la liste.'),
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retour à tes listes' }))

    expect(await box('Barbecue, aucune recette')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Nouvelle liste' })).toHaveFocus()
  })

  it('makes the list, files the recipe in it, and comes back on its box', async () => {
    const backend = useListsBackend([BBQ])
    const { user } = await openForm()

    await user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), 'Gâteaux')
    await user.click(screen.getByRole('button', { name: 'Créer et ajouter' }))

    const made = await box('Gâteaux, 1 recette')
    expect(made).toBeChecked()
    expect(made).toHaveFocus()
    expect(
      screen.getAllByText('Gâteaux est créée : la recette y est ajoutée.').length,
    ).toBeGreaterThan(0)
    expect(backend.created).toEqual([{ name: 'Gâteaux', emoji: '📖' }])
  })

  it('keeps the list unticked when the recipe could not be put in it', async () => {
    useListsBackend([BBQ])
    server.use(http.put(ENTRY, () => HttpResponse.error()))
    const { user } = await openForm()

    await user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), 'Gâteaux')
    await user.click(screen.getByRole('button', { name: 'Créer et ajouter' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Gâteaux est créée, mais la recette n’a pas pu y être ajoutée. Coche la case pour réessayer.',
    )
    expect(await box('Gâteaux, aucune recette')).not.toBeChecked()
  })

  it('says a name is taken, and keeps what was typed', async () => {
    useListsBackend([BBQ])
    server.use(http.post(url('/lists'), () => problemConflict('recipe-list-name-taken')))
    const { user } = await openForm()

    await user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), 'barbecue')
    await user.click(screen.getByRole('button', { name: 'Créer et ajouter' }))

    expect(await screen.findByText('Tu as déjà une liste qui s’appelle Barbecue.')).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue('barbecue')
  })
})

describe('« Ajouter à une liste »: a lost session', () => {
  async function refuseABox() {
    let first = true
    server.use(
      http.put(ENTRY, () => {
        if (!first) return
        first = false
        return problemResponse(401)
      }),
    )
    const view = await openSheet()
    await view.user.click(await box('Barbecue, aucune recette'))
    await screen.findByRole('alertdialog')
    return view
  }

  it('says the box was not saved, does not send it again, and reopens the sheet', async () => {
    const backend = { sent: 0 }
    useListsBackend([BBQ])
    const { router } = await refuseABox()
    server.events.on('request:start', ({ request }) => {
      if (request.method === 'PUT') backend.sent += 1
    })
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      'Reconnecte-toi pour continuer : tu reviendras sur la recette. La case que tu venais de toucher n’a pas été enregistrée.',
    )

    act(() => {
      sessionStore.signOut()
    })
    act(() => {
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })

    expect(await box('Barbecue, aucune recette')).not.toBeChecked()
    expect(await screen.findByText('Reconnecté. Touche de nouveau la case.')).toBeVisible()
    expect(router.state.location.pathname).toBe('/')
    expect(backend.sent).toBe(0)
    server.events.removeAllListeners()
  })

  it('is not closed by the cross of a notification over it', async () => {
    useListsBackend([BBQ])
    await refuseABox()
    act(() => {
      sessionStore.signOut()
    })
    act(() => {
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })
    await screen.findByText('Reconnecté. Touche de nouveau la case.')
    // A browser commits what the cross did before the click reaches the document, where a dialog decides to
    // close: the notification is already gone from the page by then.
    const commit = () => {
      flushSync(() => undefined)
    }
    document.body.addEventListener('click', commit)
    // A modal dialog switches the pointer off outside itself; the notifications switch it back on in CSS.
    const user = userEvent.setup({ pointerEventsCheck: 0 })

    await user.click(screen.getByRole('button', { name: 'Fermer la notification', hidden: true }))
    document.body.removeEventListener('click', commit)

    expect(screen.queryByText('Reconnecté. Touche de nouveau la case.')).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeVisible()
  })

  it('reopens on the form with what was typed, the focus in the name', async () => {
    useListsBackend([BBQ])
    server.use(http.post(url('/lists'), () => problemResponse(401)))
    const { user } = await openSheet()
    await box('Barbecue, aucune recette')
    await user.click(screen.getByRole('button', { name: 'Nouvelle liste' }))
    await user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), 'Gâteaux')
    await user.click(screen.getByRole('button', { name: 'Créer et ajouter' }))
    await screen.findByRole('alertdialog')

    act(() => {
      sessionStore.signOut()
    })
    act(() => {
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })

    const name = await screen.findByRole('textbox', { name: 'Nom de la liste' })
    expect(name).toHaveValue('Gâteaux')
    await waitFor(() => {
      expect(name).toHaveFocus()
    })
  })

  it('reopens nothing for another member', async () => {
    useListsBackend([BBQ])
    await refuseABox()

    act(() => {
      sessionStore.signOut()
    })
    act(() => {
      expect(sessionStore.signIn(fakeToken({ userId: 'u-2', username: 'basile' }))).toBe(true)
    })

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.queryByText('Reconnecté. Touche de nouveau la case.')).not.toBeInTheDocument()
  })
})

describe('« Ajouter à une liste »: a visitor', () => {
  beforeEach(() => {
    sessionStore.signOut()
    server.use(
      http.get(url('/recipes/r-1'), () => HttpResponse.json({ id: 'r-1', title: 'Tarte' })),
    )
  })

  it('is sent to the login, which says why, with the page and the recipe to come back to', async () => {
    const user = userEvent.setup()
    const { router } = renderPage()

    await user.click(cardButton())

    expect(
      await screen.findByText('Connecte-toi pour ranger « Tarte » dans une liste.'),
    ).toBeVisible()
    expect(router.state.location.search).toBe(`?retour=${encodeURIComponent('/?ranger=r-1')}`)
  })

  it('says nothing more on the login when the recipe cannot be read', async () => {
    server.use(http.get(url('/recipes/r-1'), () => problemResponse(500)))
    const user = userEvent.setup()
    renderPage()

    await user.click(cardButton())

    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText(/pour ranger/)).not.toBeInTheDocument()
  })

  it('finds the sheet open once back, with the wish gone from the address', async () => {
    signInAsMember()
    useListsBackend([NOEL])

    const { router } = renderPage('/?ranger=r-1')

    expect(await box('Noël, 3 recettes')).toBeChecked()
    expect(router.state.location.search).toBe('')
    expect(within(await sheet()).getByText('Tarte')).toBeVisible()
  })
})
