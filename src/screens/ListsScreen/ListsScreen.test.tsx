import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { memberKey } from '../../lib/memberStorage'
import { aList } from '../../test/fakeLists'
import { fakeToken } from '../../test/fakeToken'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { server } from '../../test/server'
import { searchEmojis, stubPickerLayout } from '../../components/EmojiPicker/emojibase.testkit'
import {
  MEMBER,
  problemConflict,
  signInAsMember,
  useListsBackend,
} from '../../app/listsBackend.testkit'
import { findTile, renderLists } from './lists.testkit'

const url = (path: string) => `${API_BASE_URL}${path}`
const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 12 })
const BARBECUE = aList({ id: 'l-bbq', name: 'Barbecue de l’été', emoji: '🍖', recipeCount: 0 })
const MAMIE = aList({ id: 'l-mamie', name: 'Recettes de mamie', emoji: '👵', recipeCount: 1 })

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
})

describe('ListsScreen: the lists', () => {
  it('shows the lists as links, each with one name that says how many recipes it has', async () => {
    useListsBackend([NOEL, BARBECUE, MAMIE])
    renderLists('/mes-listes')

    expect(await findTile('Noël, 12 recettes')).toHaveAttribute('href', '/mes-listes/l-noel')
    expect(screen.getByRole('link', { name: 'Barbecue de l’été, aucune recette' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Recettes de mamie, 1 recette' })).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'Mes listes' })).toBeVisible()
  })

  it('keeps the order the server gave (by name): the page sorts nothing', async () => {
    useListsBackend([NOEL, BARBECUE, MAMIE])
    renderLists('/mes-listes')
    await findTile('Noël, 12 recettes')

    const names = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('aria-label'))
      .filter((label) => label?.includes('recette'))

    expect(names).toEqual([
      'Barbecue de l’été, aucune recette',
      'Noël, 12 recettes',
      'Recettes de mamie, 1 recette',
    ])
  })

  it('shows the carnet’s segment of the page as the current one', async () => {
    useListsBackend([NOEL])
    renderLists('/mes-listes')
    await findTile('Noël, 12 recettes')

    const carnet = screen.getByRole('navigation', { name: 'Carnet' })

    expect(within(carnet).getByRole('link', { name: 'Mes listes' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(carnet).getByRole('link', { name: 'Mes recettes' })).toHaveAttribute(
      'href',
      '/mes-recettes',
    )
  })

  it('announces the wait', async () => {
    server.use(
      http.get(url('/lists'), async () => {
        await new Promise((resolve) => setTimeout(resolve, 600))
        return HttpResponse.json([])
      }),
    )
    renderLists('/mes-listes')

    expect(await screen.findByText('Chargement de tes listes…')).toBeInTheDocument()
  })

  it('keeps showing the tiles, without an error, when reading them again fails', async () => {
    useListsBackend([NOEL])
    const { client } = renderLists('/mes-listes')
    await findTile('Noël, 12 recettes')
    server.use(http.get(url('/lists'), () => HttpResponse.error()))

    await act(() => client.refetchQueries({ queryKey: ['lists', 'mine'] }))

    expect(screen.getByRole('link', { name: 'Noël, 12 recettes' })).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('invites to make a first list when there is none, and has no other « Nouvelle liste » button', async () => {
    useListsBackend([])
    renderLists('/mes-listes')

    expect(
      await screen.findByRole('heading', { name: 'Aucune liste pour l’instant' }),
    ).toBeVisible()
    expect(
      screen.getByText('Range tes recettes par envie : Noël, À tester, Recettes de mamie…'),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Créer ma première liste' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Nouvelle liste' })).not.toBeInTheDocument()
  })

  it('says there is no connection, and tries again', async () => {
    server.use(http.get(url('/lists'), () => HttpResponse.error()))
    const user = userEvent.setup()
    renderLists('/mes-listes')
    expect(
      await screen.findByRole('heading', { name: 'Pas de connexion pour le moment' }),
    ).toBeVisible()
    expect(
      screen.getByText('Vérifie ta connexion internet, puis réessaie. Tes listes t’attendent.'),
    ).toBeVisible()

    useListsBackend([NOEL])
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await findTile('Noël, 12 recettes')).toBeVisible()
  })

  it('says it is the server’s trouble, and that the lists are not lost', async () => {
    server.use(http.get(url('/lists'), () => problemResponse(500)))
    renderLists('/mes-listes')

    expect(
      await screen.findByRole('heading', { name: 'Impossible de charger tes listes' }),
    ).toBeVisible()
    expect(screen.getByText(/Tes listes n’ont pas disparu/)).toBeVisible()
  })

  it('replaces the button by the sentence that says why when 50 lists are reached', async () => {
    useListsBackend(
      Array.from({ length: 50 }, (_unused, rank) =>
        aList({ id: `l-${rank.toString()}`, name: `Liste ${rank.toString().padStart(2, '0')}` }),
      ),
    )
    renderLists('/mes-listes')
    await findTile('Liste 00, aucune recette')

    expect(
      screen.getByText(
        'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
      ),
    ).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Nouvelle liste' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Liste \d+/ })).toHaveLength(50)
  })

  it('asks the member to log in again when the token is refused, and says the page they come back to', async () => {
    server.use(http.get(url('/lists'), () => problemResponse(401)))
    renderLists('/mes-listes')

    expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
    expect(
      screen.getByText('Reconnecte-toi pour continuer : tu reviendras sur Mes listes.'),
    ).toBeVisible()
  })
})

describe('ListsScreen: making a list', () => {
  async function openForm() {
    const user = userEvent.setup()
    renderLists('/mes-listes')
    await findTile('Noël, 12 recettes')
    await user.click(screen.getByRole('button', { name: 'Nouvelle liste' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nouvelle liste' })
    return { user, dialog }
  }

  it('opens a sheet with the name field focused, an open book as the emoji, and « Créer la liste »', async () => {
    useListsBackend([NOEL])
    const { dialog } = await openForm()

    expect(within(dialog).getByRole('textbox', { name: 'Nom de la liste' })).toHaveFocus()
    expect(within(dialog).getByRole('button', { name: /^Émoji/ })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Créer la liste' })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Annuler' })).toBeVisible()
  })

  it.each([
    ['a phone', 390, ['Annuler', 'Créer la liste']],
    ['the narrowest phones, one above the other', 320, ['Créer la liste', 'Annuler']],
  ])('orders the buttons as they are seen on %s', async (_screen, width, expected) => {
    installMatchMedia(width)
    useListsBackend([NOEL])
    const { dialog } = await openForm()

    const names = within(dialog)
      .getAllByRole('button', { name: /^(Annuler|Créer la liste)$/ })
      .map((button) => button.textContent)

    expect(names).toEqual(expected)
  })

  it('brings the floating emoji panel into view when it opens, from a tablet', async () => {
    installMatchMedia(768)
    const restoreLayout = stubPickerLayout()
    const reveal = vi.spyOn(Element.prototype, 'scrollIntoView')
    useListsBackend([NOEL])
    const { user, dialog } = await openForm()

    await user.click(within(dialog).getByRole('button', { name: /^Émoji/ }))

    expect(reveal).toHaveBeenCalledWith({ block: 'nearest' })
    reveal.mockRestore()
    restoreLayout()
  })

  it('creates the list with its default emoji and opens it, on its title', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openForm()

    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), '  À tester ')
    await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

    expect(await screen.findByText('Liste ouverte new-1, sur son titre')).toBeVisible()
    expect(backend.created).toEqual([{ name: 'À tester', emoji: '📖' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends with « Entrée » in the field, like the main button', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openForm()

    await user.type(
      within(dialog).getByRole('textbox', { name: 'Nom de la liste' }),
      'Dimanche{Enter}',
    )

    expect(await screen.findByText(/^Liste ouverte new-1/)).toBeVisible()
    expect(backend.created).toHaveLength(1)
  })

  it('chooses another emoji in the picker that takes the place of the form, and keeps the name', async () => {
    const restoreLayout = stubPickerLayout()
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openForm()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Mes sapins')

    await user.click(within(dialog).getByRole('button', { name: /^Émoji/ }))
    expect(await screen.findByRole('dialog', { name: 'Choisir un émoji' })).toBeVisible()
    await searchEmojis(user, 'sapin')
    await user.click(await screen.findByRole('gridcell', { name: 'Sapin de Noël' }))

    const form = await screen.findByRole('dialog', { name: 'Nouvelle liste' })
    expect(within(form).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue('Mes sapins')
    const emojiButton = await within(form).findByRole('button', {
      name: 'Émoji : Sapin de Noël, changer',
    })
    expect(emojiButton).toHaveFocus()
    await user.click(within(form).getByRole('button', { name: 'Créer la liste' }))
    await screen.findByText(/^Liste ouverte new-1/)
    expect(backend.created).toEqual([{ name: 'Mes sapins', emoji: '🎄' }])
    restoreLayout()
  })

  it('goes back from the picker to the form with the arrow, nothing lost', async () => {
    const restoreLayout = stubPickerLayout()
    useListsBackend([NOEL])
    const { user, dialog } = await openForm()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Gardé')
    await user.click(within(dialog).getByRole('button', { name: /^Émoji/ }))

    await user.click(await screen.findByRole('button', { name: 'Retour au formulaire' }))

    expect(
      within(await screen.findByRole('dialog', { name: 'Nouvelle liste' })).getByRole('textbox', {
        name: 'Nom de la liste',
      }),
    ).toHaveValue('Gardé')
    restoreLayout()
  })

  it('closes without saving: « Annuler », and the next opening starts from nothing', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openForm()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Oublié')

    await user.click(within(dialog).getByRole('button', { name: 'Annuler' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(backend.created).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Nouvelle liste' }))
    expect(
      within(await screen.findByRole('dialog')).getByRole('textbox', { name: 'Nom de la liste' }),
    ).toHaveValue('')
  })

  it('cannot be closed or sent twice while the list is being created', async () => {
    let posts = 0
    useListsBackend([NOEL])
    server.use(
      http.post(url('/lists'), async () => {
        posts += 1
        await new Promise((resolve) => setTimeout(resolve, 300))
        return HttpResponse.json(aList({ id: 'new-1', name: 'Lente' }), { status: 201 })
      }),
    )
    const { user, dialog } = await openForm()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Lente')

    await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))
    const busy = await within(dialog).findByRole('button', { name: 'Création…' })
    await user.click(busy)
    await user.keyboard('{Escape}')

    expect(screen.getByRole('dialog', { name: 'Nouvelle liste' })).toBeVisible()
    await screen.findByText(/^Liste ouverte new-1/)
    expect(posts).toBe(1)
  })

  describe('when the form is refused', () => {
    it('asks for a name, on the field, and puts the focus there', async () => {
      const backend = useListsBackend([NOEL])
      const { user, dialog } = await openForm()

      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

      const field = within(dialog).getByRole('textbox', { name: 'Nom de la liste' })
      expect(field).toHaveFocus()
      expect(field).toHaveAccessibleDescription('Donne un nom à ta liste.')
      expect(backend.created).toEqual([])
    })

    it('says a name is too long, without cutting what is typed', async () => {
      const backend = useListsBackend([NOEL])
      const { user, dialog } = await openForm()
      const field = within(dialog).getByRole('textbox', { name: 'Nom de la liste' })

      await user.click(field)
      await user.paste('x'.repeat(104))

      expect(field).toHaveValue('x'.repeat(104))
      expect(within(dialog).getByText('Trop long : 100 caractères au plus.')).toBeVisible()
      expect(within(dialog).getByText('104 / 100')).toBeVisible()
      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))
      expect(backend.created).toEqual([])
    })

    it('says a name the server refuses in our words, under the name', async () => {
      useListsBackend([NOEL])
      server.use(
        http.post(url('/lists'), () =>
          problemResponse(400, 'Name must contain a visible character'),
        ),
      )
      const { user, dialog } = await openForm()

      await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'zzz')
      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

      expect(
        await within(dialog).findByText(
          'Ce nom doit contenir au moins une lettre, un chiffre ou un émoji visible.',
        ),
      ).toBeVisible()
      expect(screen.queryByText(/visible character/)).not.toBeInTheDocument()
    })

    it('cites the list that already has the name, as it is written', async () => {
      useListsBackend([NOEL])
      server.use(http.post(url('/lists'), () => problemConflict('recipe-list-name-taken')))
      const { user, dialog } = await openForm()

      await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'noel')
      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

      expect(
        await within(dialog).findByText('Tu as déjà une liste qui s’appelle Noël.'),
      ).toBeVisible()
      const field = within(dialog).getByRole('textbox', { name: 'Nom de la liste' })
      expect(field).toHaveValue('noel')
      await waitFor(() => {
        expect(field).toHaveFocus()
      })
    })

    it('stops at « Fermer » when 50 lists are reached elsewhere', async () => {
      useListsBackend([NOEL])
      server.use(http.post(url('/lists'), () => problemConflict('too-many-recipe-lists')))
      const { user, dialog } = await openForm()

      await user.type(
        within(dialog).getByRole('textbox', { name: 'Nom de la liste' }),
        'Une de trop',
      )
      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

      expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
      )
      expect(
        within(dialog).queryByRole('button', { name: 'Créer la liste' }),
      ).not.toBeInTheDocument()
      // The sheet's cross and the bar's only button are both named « Fermer »: the bar's is the last.
      const closers = within(dialog).getAllByRole('button', { name: 'Fermer' })
      const bar = closers.at(-1)
      if (bar === undefined) throw new Error('No « Fermer » button')
      await user.click(bar)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('puts the focus on the title when « Fermer » leaves no button to go back to', async () => {
      useListsBackend([NOEL])
      const { user, dialog } = await openForm()
      const fifty = Array.from({ length: 50 }, (_unused, rank) =>
        aList({ id: `l-${rank.toString()}`, name: `Liste ${rank.toString()}` }),
      )
      server.use(
        http.post(url('/lists'), () => problemConflict('too-many-recipe-lists')),
        http.get(url('/lists'), () => HttpResponse.json(fifty)),
      )
      await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'De trop')
      await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))
      await waitFor(() => {
        expect(
          screen.queryByRole('button', { name: 'Nouvelle liste', hidden: true }),
        ).not.toBeInTheDocument()
      })

      const bar = within(dialog).getAllByRole('button', { name: 'Fermer' }).at(-1)
      if (bar === undefined) throw new Error('No « Fermer » button')
      await user.click(bar)

      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1, name: 'Mes listes' })).toHaveFocus()
      })
    })

    it.each([
      [
        'a lost connection',
        () => HttpResponse.error(),
        'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
      ],
      [
        'a 408 of a server that gave up',
        () => HttpResponse.json({ status: 408 }, { status: 408 }),
        'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
      ],
      [
        'a server error',
        () => problemResponse(500),
        'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
      ],
      [
        'a 503',
        () => problemResponse(503, 'Busy', { 'Retry-After': '10' }),
        'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
      ],
    ])(
      'keeps what is typed and says it in one sentence after %s, and can try again',
      async (_name, answer, sentence) => {
        useListsBackend([NOEL])
        let first = true
        server.use(
          http.post(url('/lists'), () => {
            if (first) {
              first = false
              return answer()
            }
            return HttpResponse.json(aList({ id: 'new-9', name: 'Gardée' }), { status: 201 })
          }),
        )
        const { user, dialog } = await openForm()
        await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Gardée')

        await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

        expect(await within(dialog).findByRole('alert')).toHaveTextContent(sentence)
        expect(within(dialog).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue(
          'Gardée',
        )
        await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))
        expect(await screen.findByText(/^Liste ouverte new-9/)).toBeVisible()
      },
    )
  })

  it('keeps the name and the emoji when the session ends, and reopens the form when the member is back', async () => {
    useListsBackend([NOEL])
    const { user, dialog } = await openForm()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), 'Mes gâteaux')
    server.use(http.post(url('/lists'), () => problemResponse(401)))

    await user.click(within(dialog).getByRole('button', { name: 'Créer la liste' }))

    expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
    expect(
      screen.getByText(
        /Ta liste est gardée\. Reconnecte-toi pour continuer : tu reviendras ici, avec le nom et l’émoji tels quels\./,
      ),
    ).toBeVisible()
    expect(window.localStorage.getItem(memberKey(MEMBER.userId, 'list-form'))).toContain(
      'Mes gâteaux',
    )
  })
})

describe('ListsScreen: a shared device', () => {
  it('never shows the lists of the member who was there before to the next one', async () => {
    const tokenOfA = sessionStore.getToken()
    server.use(
      http.get(url('/lists'), ({ request }) =>
        HttpResponse.json(
          request.headers.get('Authorization') === `Bearer ${tokenOfA ?? ''}`
            ? [NOEL]
            : [aList({ id: 'l-b', name: 'Liste de Basile', recipeCount: 3 })],
        ),
      ),
    )
    const { router } = renderLists('/mes-listes')
    await findTile('Noël, 12 recettes')

    await act(() => router.navigate('/'))
    act(() => {
      sessionStore.signOut()
      sessionStore.signIn(fakeToken({ userId: 'u-2', username: 'basile' }))
    })
    await act(() => router.navigate('/mes-listes'))

    expect(await findTile('Liste de Basile, 3 recettes')).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Noël, 12 recettes' })).not.toBeInTheDocument()
  })
})

describe('ListsScreen: coming back after a lost session', () => {
  it('reopens the form with what was typed, and says so; the next visit finds nothing', async () => {
    useListsBackend([NOEL])
    window.localStorage.setItem(
      memberKey(MEMBER.userId, 'list-form'),
      JSON.stringify({ kind: 'create', name: 'Mes gâteaux', emoji: '🎂' }),
    )
    renderLists('/mes-listes')

    const form = await screen.findByRole('dialog', { name: 'Nouvelle liste' })
    expect(within(form).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue(
      'Mes gâteaux',
    )
    expect(await screen.findByText('Reconnecté. Ta liste est gardée.')).toBeVisible()
    await waitFor(() => {
      expect(window.localStorage.getItem(memberKey(MEMBER.userId, 'list-form'))).toBeNull()
    })
  })

  it('puts the focus on the page’s title when the reopened form is closed: no button opened it', async () => {
    useListsBackend([NOEL])
    window.localStorage.setItem(
      memberKey(MEMBER.userId, 'list-form'),
      JSON.stringify({ kind: 'create', name: 'Mes gâteaux', emoji: '🎂' }),
    )
    const user = userEvent.setup()
    renderLists('/mes-listes')
    const form = await screen.findByRole('dialog', { name: 'Nouvelle liste' })

    await user.click(within(form).getByRole('button', { name: 'Annuler' }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Mes listes' })).toHaveFocus()
    })
  })

  it('does not reopen what another member left', async () => {
    useListsBackend([NOEL])
    sessionStore.signOut()
    window.localStorage.setItem(
      memberKey('u-other', 'list-form'),
      JSON.stringify({ kind: 'create', name: 'Secret', emoji: '🎂' }),
    )
    sessionStore.signIn(fakeToken({ userId: 'u-2', username: 'basile' }))
    renderLists('/mes-listes')

    await findTile('Noël, 12 recettes')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
