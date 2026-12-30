import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { listKeys } from '../../api/listKeys'
import {
  MEMBER,
  problemConflict,
  recipesOf,
  signInAsMember,
  useListsBackend,
} from '../../app/listsBackend.testkit'
import { memberKey } from '../../lib/memberStorage'
import { aList } from '../../test/fakeLists'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { readAgain } from '../../test/readAgain'
import { server } from '../../test/server'
import { findCard, renderList } from './list.testkit'

const url = (path: string) => `${API_BASE_URL}${path}`
const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 3 })
const ENTRY = url('/lists/l-noel/recipes/:recipeId')
const BANNER = 'Gérer la liste : touche « Retirer » sous une recette.'

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

/** The page of the list with « Gérer la liste » chosen in its menu. */
async function manage(path?: string) {
  const user = userEvent.setup()
  const view = renderList(path)
  await user.click(await screen.findByRole('button', { name: 'Actions sur la liste' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Gérer la liste' }))
  await screen.findByRole('button', { name: 'Terminé' })
  return { user, ...view }
}

const removeButton = (recipe: string) => screen.findByRole('button', { name: `Retirer ${recipe}` })
const toast = () => screen.findByText('Retirée de Noël.')

describe('ListScreen: « Gérer la liste »', () => {
  it('puts « Terminé » in place of the menu, with the focus, says what to do, and offers « Retirer » under each card', async () => {
    useListsBackend([NOEL])
    await manage()

    expect(screen.getByRole('button', { name: 'Terminé' })).toHaveFocus()
    expect(screen.getByText(BANNER)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Actions sur la liste' })).not.toBeInTheDocument()
    expect(await removeButton('Recette 1')).toHaveTextContent('Retirer')
    expect(screen.getAllByRole('button', { name: /^Retirer Recette/ })).toHaveLength(3)
    // The card is still one link.
    expect(screen.getByRole('link', { name: 'Recette 1' })).toBeVisible()
  })

  it('shows no photo while it lasts, and gives the focus back to « ⋯ » when it is left', async () => {
    useListsBackend([aList({ ...NOEL, coverVersion: 'v1' })])
    server.use(
      http.get(
        url('/lists/l-noel/cover'),
        () => new HttpResponse('photo', { headers: { 'Content-Type': 'image/jpeg' } }),
      ),
    )
    const { user } = await manage()
    expect(document.querySelector('.aspect-banner')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Terminé' }))

    expect(screen.getByRole('button', { name: 'Actions sur la liste' })).toHaveFocus()
    expect(screen.queryByText(BANNER)).not.toBeInTheDocument()
    await waitFor(() => {
      expect(document.querySelector('.aspect-banner')).not.toBeNull()
    })
  })

  it('is started by its own button from a desktop, which gets the focus back', async () => {
    installMatchMedia(1280)
    useListsBackend([NOEL])
    const user = userEvent.setup()
    renderList()

    await user.click(await screen.findByRole('button', { name: 'Gérer la liste' }))
    expect(screen.getByRole('button', { name: 'Terminé' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Terminé' }))

    expect(screen.getByRole('button', { name: 'Gérer la liste' })).toHaveFocus()
  })

  it('takes a recipe out once the server has said so, says it, and moves on to the next card', async () => {
    const backend = useListsBackend([NOEL])
    const { user } = await manage()

    await user.click(await removeButton('Recette 1'))

    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
    })
    expect(backend.removed).toEqual(['l-noel/r-1'])
    expect(await screen.findByText('2 recettes')).toBeVisible()
    expect(screen.getByText('Recette 1 retirée de Noël. Il reste 2 recettes.')).toBeInTheDocument()
    expect(await toast()).toBeVisible()
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeVisible()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retirer Recette 2' })).toHaveFocus()
    })
  })

  it('keeps the card, its button busy, until the answer arrives, and sends it once', async () => {
    useListsBackend([NOEL])
    let requests = 0
    server.use(
      http.delete(ENTRY, async () => {
        requests += 1
        await delay(200)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user } = await manage()

    await user.click(await removeButton('Recette 1'))
    const busy = await screen.findByRole('button', { name: 'Retrait en cours : Recette 1' })
    expect(busy).toHaveTextContent('Retrait…')
    await user.click(busy)

    expect(screen.getByRole('link', { name: 'Recette 1' })).toBeVisible()
    await toast()
    expect(requests).toBe(1)
  })

  it('moves back to the card before the last one removed', async () => {
    useListsBackend([NOEL])
    const { user } = await manage()

    await user.click(await removeButton('Recette 3'))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retirer Recette 2' })).toHaveFocus()
    })
  })

  it('shows one notification, the latest, and « Annuler » puts that recipe back', async () => {
    const backend = useListsBackend([NOEL])
    const { user } = await manage()
    await user.click(await removeButton('Recette 1'))
    await toast()
    await user.click(await removeButton('Recette 2'))
    await screen.findByText('Recette 2 retirée de Noël. Il reste 1 recette.')
    expect(screen.getAllByText('Retirée de Noël.')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(await findCard('Recette 2')).toBeVisible()
    expect(backend.added).toEqual(['l-noel/r-2'])
    expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
    expect(screen.getByText('Recette 2 remise dans Noël.')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retirer Recette 2' })).toHaveFocus()
    })
  })

  it('follows the card that leaves, whatever order the answers come in', async () => {
    useListsBackend([NOEL])
    const waiting: (() => void)[] = []
    server.use(
      http.delete(ENTRY, async () => {
        await new Promise<void>((resolve) => waiting.push(resolve))
      }),
    )
    const { user } = await manage()
    await user.click(await removeButton('Recette 2'))
    await user.click(await removeButton('Recette 1'))
    await waitFor(() => {
      expect(waiting).toHaveLength(2)
    })

    waiting[0]?.()
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Recette 2' })).not.toBeInTheDocument()
    })
    // The person is on the other card's button: the focus stays.
    expect(screen.getByRole('button', { name: 'Retrait en cours : Recette 1' })).toHaveFocus()
    waiting[1]?.()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retirer Recette 3' })).toHaveFocus()
    })
  })

  it('loses no recipe to « Voir plus » pressed while the list is read again after a removal', async () => {
    useListsBackend([aList({ ...NOEL, recipeCount: 25 })])
    const { user } = await manage()
    await removeButton('Recette 1')
    server.use(
      http.get('*/recipes', async () => {
        await delay(150)
      }),
    )

    await user.click(await removeButton('Recette 1'))
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Voir plus de recettes' }))

    // The tap is answered at once, though the next page waits for the first ones.
    expect(screen.getByRole('button', { name: /Chargement/ })).toHaveAttribute('aria-busy', 'true')
    expect(await screen.findByRole('link', { name: 'Recette 25' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Recette 21' })).toBeVisible()
  })

  it('counts each of two removals that are on their way at once', async () => {
    useListsBackend([aList({ ...NOEL, recipeCount: 2 })])
    const { user } = await manage()
    await removeButton('Recette 2')
    server.use(
      // The list is slow to be read again: the count on the page is the one the answers left.
      http.get(url('/lists/l-noel'), async () => {
        await delay(400)
      }),
      http.delete(ENTRY, async () => {
        await delay(100)
      }),
    )

    await user.click(await removeButton('Recette 1'))
    await user.click(await removeButton('Recette 2'))

    expect(
      await screen.findByText('Recette 2 retirée de Noël. La liste est vide.'),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
    })
    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
  })

  it('counts a removal sent while the list is being read again', async () => {
    useListsBackend([aList({ ...NOEL, recipeCount: 1 })])
    const { user, client } = await manage()
    const button = await removeButton('Recette 1')
    server.use(
      http.get(url('/lists/l-noel'), async () => {
        await delay(50)
      }),
      http.delete(ENTRY, async () => {
        await delay(200)
      }),
    )

    void client.refetchQueries({ queryKey: listKeys.detail('l-noel') })
    await user.click(button)

    expect(
      await screen.findByText('Recette 1 retirée de Noël. La liste est vide.'),
    ).toBeInTheDocument()
  })

  it('ends the mode for good when the list turns out to be empty, on the list’s name', async () => {
    const backend = useListsBackend([NOEL])
    const { client } = await manage()
    await removeButton('Recette 1')

    backend.lists = [aList({ ...NOEL, recipeCount: 0 })]
    await readAgain(client)

    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
    backend.lists = [NOEL]
    await readAgain(client)
    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
  })

  it('announces no recipe that « Voir plus » did not add', async () => {
    useListsBackend([aList({ ...NOEL, recipeCount: 21 })])
    const { user } = await manage()
    await removeButton('Recette 1')
    server.use(
      http.get('*/recipes', async () => {
        await delay(150)
      }),
    )

    await user.click(await removeButton('Recette 1'))
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: 'Voir plus de recettes' }))
    await screen.findByText('Tu as tout vu : 20 recettes.')

    expect(screen.queryByText(/de plus chargée/)).not.toBeInTheDocument()
  })

  it('leaves the focus where it was moved while « Annuler » was on its way', async () => {
    useListsBackend([NOEL])
    server.use(
      http.put(ENTRY, async () => {
        await delay(100)
      }),
    )
    const { user } = await manage()
    await user.click(await removeButton('Recette 1'))
    await toast()
    await user.click(screen.getByRole('button', { name: 'Annuler' }))
    const other = screen.getByRole('button', { name: 'Retirer Recette 3' })

    act(() => {
      other.focus()
    })
    await findCard('Recette 1')

    expect(other).toHaveFocus()
  })

  it('says a search was emptied, stays on, and puts the focus on « Terminé »', async () => {
    useListsBackend([NOEL])
    const { user } = await manage('/mes-listes/l-noel?q=Recette+3')

    await user.click(await removeButton('Recette 3'))

    expect(await screen.findByText('Aucune recette pour « Recette 3 »')).toBeVisible()
    expect(screen.getByText('Aucune recette sur 2')).toBeVisible()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Terminé' })).toHaveFocus()
    })
  })

  it('ends with the last recipe: the empty list, its name focused, and « Annuler » still there', async () => {
    useListsBackend([aList({ ...NOEL, recipeCount: 1 })])
    const { user } = await manage()

    await user.click(await removeButton('Recette 1'))

    expect(await screen.findByText('Cette liste est vide')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
    expect(screen.getByText('Recette 1 retirée de Noël. La liste est vide.')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
    })
    await user.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(await findCard('Recette 1')).toBeVisible()
    // The mode does not come back by itself, and the focus is not lost with the notification.
    expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
  })

  describe('when a removal is refused', () => {
    it.each([
      ['a lost connection', () => HttpResponse.error()],
      ['a server error', () => problemResponse(500)],
    ])('keeps the card after %s, says so, and tries again', async (_name, answer) => {
      const backend = useListsBackend([NOEL])
      let first = true
      server.use(
        http.delete(ENTRY, () => {
          if (!first) return
          first = false
          return answer()
        }),
      )
      const { user } = await manage()

      await user.click(await removeButton('Recette 1'))

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(
        'Impossible de retirer la recette. Vérifie ta connexion, puis réessaie.',
      )
      expect(await removeButton('Recette 1')).toBeVisible()
      await user.click(within(alert).getByRole('button', { name: 'Réessayer' }))
      await waitFor(() => {
        expect(backend.removed).toEqual(['l-noel/r-1'])
      })
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Retirer Recette 2' })).toHaveFocus()
      })
    })

    it('keeps the focused button, and brings it clear of the notification', async () => {
      useListsBackend([NOEL])
      server.use(http.delete(ENTRY, () => HttpResponse.error()))
      const { user } = await manage()
      const button = await removeButton('Recette 1')
      const scroll = vi.spyOn(button, 'scrollIntoView')

      await user.click(button)
      await screen.findByRole('alert')

      expect(button).toHaveFocus()
      expect(scroll).toHaveBeenCalledWith({ block: 'nearest' })
    })

    it('gives the focus to the card that is tried again', async () => {
      useListsBackend([NOEL])
      let first = true
      server.use(
        http.delete(ENTRY, async () => {
          if (first) {
            first = false
            return HttpResponse.error()
          }
          await delay(200)
          return new HttpResponse(null, { status: 204 })
        }),
      )
      const { user } = await manage()
      await user.click(await removeButton('Recette 1'))
      const alert = await screen.findByRole('alert')

      await user.click(within(alert).getByRole('button', { name: 'Réessayer' }))

      expect(
        await screen.findByRole('button', { name: 'Retrait en cours : Recette 1' }),
      ).toHaveFocus()
      await toast()
    })

    it('leaves the focus alone when the card of a removal that failed goes for another reason', async () => {
      useListsBackend([NOEL])
      server.use(http.delete(ENTRY, () => HttpResponse.error()))
      const { user, router } = await manage()
      await user.click(await removeButton('Recette 1'))
      await screen.findByRole('alert')

      await act(() => router.navigate('/mes-listes/l-noel?q=Recette+2'))
      await waitFor(() => {
        expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
      })

      expect(screen.getByRole('button', { name: 'Retirer Recette 2' })).not.toHaveFocus()
      expect(screen.getByRole('button', { name: 'Terminé' })).not.toHaveFocus()
    })

    it('goes back to « Mes listes » when the list is gone', async () => {
      const backend = useListsBackend([NOEL])
      const { user } = await manage()
      backend.lists = []

      await user.click(await removeButton('Recette 1'))

      expect(await screen.findByText('Page Mes listes, sur son titre')).toBeVisible()
      expect(screen.getByText('Cette liste n’existe plus.')).toBeVisible()
    })

    it('asks to log in again, does not send it again, and says so when the member is back', async () => {
      const backend = useListsBackend([NOEL])
      server.use(http.delete(ENTRY, () => problemResponse(401)))
      const { user, unmount } = await manage()

      await user.click(await removeButton('Recette 1'))

      expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
      expect(screen.queryByRole('alert', { name: /Impossible/ })).not.toBeInTheDocument()
      expect(window.sessionStorage.getItem(memberKey(MEMBER.userId, 'list-removal'))).not.toBeNull()
      unmount()
      server.resetHandlers()
      useListsBackend([NOEL])
      signInAsMember()
      renderList()

      expect(await screen.findByText('Reconnecté. La recette n’a pas été retirée.')).toBeVisible()
      expect(await findCard('Recette 1')).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Terminé' })).not.toBeInTheDocument()
      expect(backend.removed).toEqual([])
      expect(window.sessionStorage.getItem(memberKey(MEMBER.userId, 'list-removal'))).toBeNull()
    })
  })

  describe('when « Annuler » is refused', () => {
    /** A first recipe removed while the list is managed; what is left to do is « Annuler ». */
    async function removeThenUndo() {
      const view = await manage()
      await view.user.click(await removeButton('Recette 1'))
      await toast()
      const undo = () => view.user.click(screen.getByRole('button', { name: 'Annuler' }))
      return { undo, ...view }
    }

    let backend: ReturnType<typeof useListsBackend>

    beforeEach(() => {
      backend = useListsBackend([NOEL])
    })

    it('says there is no connection, and tries again', async () => {
      const { undo, user } = await removeThenUndo()
      let first = true
      server.use(
        http.put(ENTRY, () => {
          if (!first) return
          first = false
          return HttpResponse.error()
        }),
      )

      await undo()

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(
        'Impossible de remettre la recette. Vérifie ta connexion, puis réessaie.',
      )
      await user.click(within(alert).getByRole('button', { name: 'Réessayer' }))
      expect(await findCard('Recette 1')).toBeVisible()
      expect(backend.added).toEqual(['l-noel/r-1'])
    })

    it.each([
      [
        'the recipe was deleted meanwhile',
        () => problemResponse(404),
        'Cette recette n’existe plus : elle ne peut pas revenir dans Noël.',
      ],
      [
        'the list has become full',
        () => problemConflict('recipe-list-full'),
        'Noël est pleine : 200 recettes au plus. Retire-en une, puis remets celle-ci.',
      ],
    ])('says why when %s, with nothing to try again', async (_name, answer, sentence) => {
      const { undo } = await removeThenUndo()
      server.use(http.put(ENTRY, answer))

      await undo()

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(sentence)
      expect(within(alert).queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument()
    })

    it('goes back to « Mes listes » when the list is gone', async () => {
      const { undo } = await removeThenUndo()
      backend.lists = []

      await undo()

      expect(await screen.findByText('Page Mes listes, sur son titre')).toBeVisible()
      expect(screen.getByText('Cette liste n’existe plus.')).toBeVisible()
    })

    it('asks to log in again when the token is refused, and says so when the member is back', async () => {
      const { undo, unmount } = await removeThenUndo()
      server.use(http.put(ENTRY, () => problemResponse(401)))

      await undo()

      expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
      unmount()
      useListsBackend([NOEL])
      signInAsMember()
      renderList()
      expect(await screen.findByText('Reconnecté. La recette n’a pas été remise.')).toBeVisible()
    })
  })
})

describe('ListScreen: a recipe hidden by an administrator', () => {
  function useOneHiddenRecipe() {
    const backend = useListsBackend([NOEL])
    const [first, second, third] = recipesOf(3)
    if (first === undefined || second === undefined || third === undefined) throw new Error('three')
    // As the back end sends it: its id and nothing else.
    const hidden = { id: second.id, unavailable: true }
    server.use(
      http.get(url('/recipes'), () =>
        HttpResponse.json({
          number: 0,
          last: true,
          totalElements: 3,
          content: [first, hidden, third],
        }),
      ),
    )
    return backend
  }

  it('keeps its place, greyed: nothing to open, nothing to add to a list', async () => {
    useOneHiddenRecipe()
    renderList()

    const row = (await screen.findByRole('heading', { name: 'Recette indisponible' })).closest('li')
    if (row === null) throw new Error('The row was expected in the list')
    expect(row).toHaveTextContent('Elle reviendra ici si elle est de nouveau visible.')
    expect(within(row).queryByRole('link')).not.toBeInTheDocument()
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
    expect(row.previousElementSibling).toHaveTextContent('Recette 1')
    expect(row.nextElementSibling).toHaveTextContent('Recette 3')
  })

  it('can be taken out, without « Annuler »: it could not come back', async () => {
    const backend = useOneHiddenRecipe()
    const { user } = await manage()

    await user.click(await removeButton('Recette indisponible'))

    expect(await toast()).toBeVisible()
    expect(backend.removed).toEqual(['l-noel/r-2'])
    expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeInTheDocument()
  })
})
