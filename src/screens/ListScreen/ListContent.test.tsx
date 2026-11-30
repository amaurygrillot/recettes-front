import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { signInAsMember, useListsBackend } from '../../app/listsBackend.testkit'
import { aList } from '../../test/fakeLists'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { server } from '../../test/server'
import { findCard, renderList } from './list.testkit'

const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 3 })

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
})

describe('ListScreen: the recipes of a list', () => {
  it('reads them through the search of the list, the latest added first, twenty at a time', async () => {
    const backend = useListsBackend([NOEL])
    renderList()

    expect(await findCard('Recette 1')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Recette 3' })).toBeVisible()
    expect(Object.fromEntries(backend.recipeQueries.at(-1) ?? [])).toEqual({
      listId: 'l-noel',
      sortBy: 'ADDED_AT',
      direction: 'DESC',
      size: '20',
      page: '0',
    })
    expect(screen.getByRole('button', { name: /Trier : Ajoutées récemment/ })).toBeVisible()
  })

  it('says what it is locked on, and offers its own field and « Filtres »', async () => {
    useListsBackend([NOEL])
    renderList()
    await findCard('Recette 1')

    expect(screen.getByText('Liste verrouillée :', { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chercher dans Noël' })).toHaveTextContent(
      'Chercher dans Noël…',
    )
    expect(screen.getByRole('button', { name: 'Filtres' })).toBeVisible()
    expect(screen.queryByText(/recettes? sur/)).not.toBeInTheDocument()
  })

  it('adds the next twenty with « Voir plus »', async () => {
    const backend = useListsBackend([aList({ ...NOEL, recipeCount: 27 })])
    const user = userEvent.setup()
    renderList()
    await findCard('Recette 1')
    expect(screen.getByText('20 sur 27 recettes')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Voir plus de recettes' }))

    expect(await findCard('Recette 27')).toBeVisible()
    expect(backend.recipeQueries.at(-1)?.get('page')).toBe('1')
  })

  it('says a list without recipes is empty: nothing to search or sort, nothing to manage', async () => {
    const backend = useListsBackend([aList({ ...NOEL, recipeCount: 0 })])
    const user = userEvent.setup()
    const { router, createButton } = renderList()

    expect(await screen.findByText('Cette liste est vide')).toBeVisible()
    expect(createButton.mode).toBe('round')
    expect(screen.queryByRole('button', { name: /Chercher dans/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Trier/ })).not.toBeInTheDocument()
    expect(backend.recipeQueries).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))
    await screen.findByRole('menuitem', { name: 'Modifier la liste' })
    expect(screen.queryByRole('menuitem', { name: 'Gérer la liste' })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('link', { name: 'Parcourir les recettes' }))
    expect(router.state.location.pathname).toBe('/')
  })

  describe('searched and sorted', () => {
    it.each([
      [3, 'recette', '3 recettes sur 3'],
      [3, 'Recette 2', '1 recette sur 3'],
      [3, 'zzz', 'Aucune recette sur 3'],
    ])('counts what is found of %i for « %s »', async (recipeCount, words, line) => {
      useListsBackend([aList({ ...NOEL, recipeCount })])
      renderList(`/mes-listes/l-noel?q=${encodeURIComponent(words)}`)

      expect(await screen.findByText(line)).toBeVisible()
    })

    it('says what found nothing, and takes the whole search away while keeping the list', async () => {
      const backend = useListsBackend([NOEL])
      const user = userEvent.setup()
      const { router, createButton } = renderList('/mes-listes/l-noel?q=zzz&tri=titre-az')

      expect(await screen.findByText('Aucune recette pour « zzz »')).toBeVisible()
      // It would cover « Tout effacer ».
      expect(createButton.mode).toBe('hidden')
      expect(
        screen.getByText(
          'Dans Noël, rien ne correspond. Retire un critère pour en voir davantage.',
        ),
      ).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Tout effacer' }))

      expect(await findCard('Recette 1')).toBeVisible()
      // The card that held the button is gone: the focus is on the list’s name.
      expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
      expect(router.state.location.search).toBe('?tri=titre-az')
      expect(backend.recipeQueries.at(-1)?.get('title')).toBeNull()
      expect(createButton.mode).toBe('round')
    })

    it('has its own words when only filters find nothing', async () => {
      useListsBackend([NOEL])
      server.use(
        http.get('*/recipes', () =>
          HttpResponse.json({ content: [], last: true, number: 0, totalElements: 0 }),
        ),
      )
      renderList('/mes-listes/l-noel?auteur=Basile')

      expect(await screen.findByText('Aucune recette ne correspond')).toBeVisible()
    })

    it('sorts from a sheet of six orders, and keeps the choice in the address', async () => {
      const backend = useListsBackend([NOEL])
      const user = userEvent.setup()
      const { router } = renderList()
      await findCard('Recette 1')

      await user.click(screen.getByRole('button', { name: /Trier :/ }))
      const sheet = await screen.findByRole('dialog', { name: 'Trier par' })
      expect(
        within(sheet)
          .getAllByRole('radio')
          .map((radio) => radio.closest('label')?.textContent),
      ).toEqual([
        'Ajoutées récemment',
        'Ajoutées en premier',
        'Plus récentes',
        'Récemment modifiées',
        'Titre A → Z',
        'Titre Z → A',
      ])
      await user.click(within(sheet).getByRole('radio', { name: 'Ajoutées en premier' }))

      expect(router.state.location.search).toBe('?tri=ajoutees-en-premier')
      await waitFor(() => {
        expect(backend.recipeQueries.at(-1)?.get('direction')).toBe('ASC')
      })
      expect(backend.recipeQueries.at(-1)?.get('sortBy')).toBe('ADDED_AT')
    })

    it('searches inside the list from its field, and stays on its page', async () => {
      const backend = useListsBackend([NOEL])
      const user = userEvent.setup()
      const { router } = renderList()
      await findCard('Recette 1')

      await user.click(screen.getByRole('button', { name: 'Chercher dans Noël' }))
      const sheet = await screen.findByRole('dialog', { name: 'Rechercher' })
      expect(within(sheet).getByText('Liste verrouillée :', { exact: false })).toBeInTheDocument()
      expect(within(sheet).getByRole('button', { name: 'Rechercher' })).toBeEnabled()
      await user.type(
        within(sheet).getByRole('searchbox', { name: 'Chercher dans Noël' }),
        'Recette 2{Enter}',
      )

      expect(await screen.findByText('1 recette sur 3')).toBeVisible()
      expect(router.state.location.pathname).toBe('/mes-listes/l-noel')
      expect(router.state.location.search).toBe('?q=Recette+2')
      expect(backend.recipeQueries.at(-1)?.get('listId')).toBe('l-noel')
      expect(screen.getByRole('button', { name: 'Chercher dans Noël : Recette 2' })).toBeVisible()
    })

    it('has the filters in a column and the sort as a list from a desktop', async () => {
      installMatchMedia(1280)
      const backend = useListsBackend([NOEL])
      const user = userEvent.setup()
      renderList()
      await findCard('Recette 1')

      expect(screen.getByRole('heading', { name: 'Filtres' })).toBeVisible()
      await user.selectOptions(screen.getByRole('combobox', { name: /Trier/ }), 'Titre A → Z')

      await waitFor(() => {
        expect(backend.recipeQueries.at(-1)?.get('sortBy')).toBe('TITLE')
      })
    })
  })

  describe('when they cannot be read', () => {
    it.each([
      ['a lost connection', () => HttpResponse.error(), 'Pas de connexion pour le moment'],
      ['a server error', () => problemResponse(500), 'Impossible de charger la liste'],
    ])('says so after %s, under the header, and tries again', async (_name, answer, title) => {
      useListsBackend([NOEL])
      let first = true
      server.use(
        http.get('*/recipes', () => {
          if (!first) return
          first = false
          return answer()
        }),
      )
      const user = userEvent.setup()
      const { createButton } = renderList()

      expect(await screen.findByRole('heading', { level: 2, name: title })).toBeVisible()
      expect(createButton.mode).toBe('hidden')
      expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Réessayer' }))

      expect(await findCard('Recette 1')).toBeVisible()
    })

    it('says the list is gone when its recipes answer that it is not there any more', async () => {
      const backend = useListsBackend([NOEL])
      server.use(
        http.get('*/recipes', () => {
          backend.lists = []
          return problemResponse(404)
        }),
      )
      renderList()

      expect(
        await screen.findByRole('heading', { name: 'Cette liste n’existe plus' }),
      ).toBeVisible()
    })

    it('says what the server refused in a search it will refuse again', async () => {
      useListsBackend([NOEL])
      server.use(http.get('*/recipes', () => problemResponse(400, 'Author name is too long')))
      renderList('/mes-listes/l-noel?auteur=x')

      expect(await screen.findByText(/Certaines informations ne sont pas valides/)).toBeVisible()
      expect(screen.queryByText(/Un souci de notre côté/)).not.toBeInTheDocument()
    })

    it('says the list is gone when « Voir plus » finds it gone', async () => {
      const backend = useListsBackend([aList({ ...NOEL, recipeCount: 25 })])
      const user = userEvent.setup()
      renderList()
      await findCard('Recette 1')
      backend.lists = []

      await user.click(screen.getByRole('button', { name: 'Voir plus de recettes' }))

      expect(
        await screen.findByRole('heading', { name: 'Cette liste n’existe plus' }),
      ).toBeVisible()
    })

    it('asks to log in again when the token is refused', async () => {
      useListsBackend([NOEL])
      server.use(http.get('*/recipes', () => problemResponse(401)))
      renderList()

      expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
    })
  })
})
