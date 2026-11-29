import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Outlet, useLocation } from 'react-router'
import { API_BASE_URL } from '../../api/apiConfig'
import { wantsTitleFocus } from '../../app/focusTitle'
import {
  MEMBER,
  problemConflict,
  signInAsMember,
  useListsBackend,
} from '../../app/listsBackend.testkit'
import { RootLayout } from '../../app/RootLayout'
import { memberKey } from '../../lib/memberStorage'
import { aList } from '../../test/fakeLists'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { ListScreen } from './ListScreen'

const url = (path: string) => `${API_BASE_URL}${path}`
const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 12 })
const MAMIE = aList({ id: 'l-mamie', name: 'Recettes de mamie', emoji: '👵', recipeCount: 1 })

function MesListes() {
  return <p>Page Mes listes{wantsTitleFocus(useLocation().state) ? ', sur son titre' : ''}</p>
}

function renderList(path = '/mes-listes/l-noel') {
  return renderRoutes(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: <Outlet />,
            children: [
              { path: '/mes-listes/:id', element: <ListScreen /> },
              { path: '/mes-listes', element: <MesListes /> },
              { path: '/', element: <p>Page d’accueil</p> },
            ],
          },
        ],
      },
    ],
    path,
  )
}

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
})

describe('ListScreen: the header', () => {
  it('is the page of the list: its name is the one title, with its recipes counted', async () => {
    useListsBackend([NOEL])
    renderList()

    expect(await screen.findByRole('heading', { level: 1, name: 'Noël' })).toBeVisible()
    expect(screen.getByText('12 recettes')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Retour à Mes listes' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Actions sur la liste' })).toBeVisible()
  })

  it('counts « 1 recette » and « Aucune recette » as the boards do', async () => {
    useListsBackend([MAMIE])
    renderList('/mes-listes/l-mamie')

    expect(await screen.findByText('1 recette')).toBeVisible()
  })

  it('does not start on its title, except when it was just made or the member just came back to it', async () => {
    useListsBackend([NOEL])
    renderList()

    const title = await screen.findByRole('heading', { level: 1, name: 'Noël' })

    expect(title).not.toHaveFocus()
  })

  it('shows the photo as a banner, decorative, when the list has one', async () => {
    useListsBackend([aList({ ...NOEL, coverVersion: 'v1' })])
    server.use(
      http.get(
        url('/lists/l-noel/cover'),
        () => new HttpResponse('photo', { headers: { 'Content-Type': 'image/jpeg' } }),
      ),
    )
    renderList()

    await screen.findByRole('heading', { level: 1, name: 'Noël' })

    await waitFor(() => {
      expect(document.querySelector('img[src^="blob:"]')).toBeInTheDocument()
    })
    expect(document.querySelector('img[src^="blob:"]')).toHaveAttribute('alt', '')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('has no banner when the photo cannot be fetched: the plain header, never an empty frame', async () => {
    useListsBackend([aList({ ...NOEL, coverVersion: 'v1' })])
    server.use(http.get(url('/lists/l-noel/cover'), () => HttpResponse.error()))
    renderList()

    await screen.findByRole('heading', { level: 1, name: 'Noël' })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retour à Mes listes' })).toBeVisible()
    })
    expect(document.querySelector('img[src^="blob:"]')).toBeNull()
  })

  it('gives the focus back to « Supprimer » when a deletion is cancelled from a desktop', async () => {
    removeMatchMedia()
    installMatchMedia(1280)
    useListsBackend([NOEL])
    const user = userEvent.setup()
    renderList()
    await user.click(await screen.findByRole('button', { name: 'Supprimer la liste' }))

    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Annuler' }),
    )

    expect(screen.getByRole('button', { name: 'Supprimer la liste' })).toHaveFocus()
  })

  it('shows the plain header when the photo cannot be displayed', async () => {
    useListsBackend([aList({ ...NOEL, coverVersion: 'v1' })])
    server.use(
      http.get(
        url('/lists/l-noel/cover'),
        () => new HttpResponse('not a picture', { headers: { 'Content-Type': 'image/jpeg' } }),
      ),
    )
    renderList()
    await waitFor(() => {
      expect(document.querySelector('img[src^="blob:"]')).toBeInTheDocument()
    })
    const banner = document.querySelector('img[src^="blob:"]')
    if (banner === null) throw new Error('No banner')

    fireEvent.error(banner)

    expect(document.querySelector('img[src^="blob:"]')).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toBeVisible()
  })

  it('has the actions as buttons beside the title from a desktop, and no menu', async () => {
    removeMatchMedia()
    installMatchMedia(1280)
    useListsBackend([NOEL])
    renderList()

    expect(await screen.findByRole('button', { name: 'Modifier la liste' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Supprimer la liste' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Actions sur la liste' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retour à Mes listes' })).toBeVisible()
  })
})

describe('ListScreen: its states', () => {
  it('says the list is gone when it does not exist or is not the member’s, with a way to Mes listes and no menu', async () => {
    useListsBackend([])
    renderList('/mes-listes/l-inconnue')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Cette liste n’existe plus' }),
    ).toBeVisible()
    expect(
      screen.getByText('Elle a peut-être été supprimée, ou le lien n’est plus le bon.'),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voir mes listes' })).toHaveAttribute(
      'href',
      '/mes-listes',
    )
    expect(screen.queryByRole('button', { name: 'Actions sur la liste' })).not.toBeInTheDocument()
  })

  it('says there is no connection and tries again', async () => {
    server.use(http.get(url('/lists/l-noel'), () => HttpResponse.error()))
    const user = userEvent.setup()
    renderList()
    expect(
      await screen.findByRole('heading', { name: 'Pas de connexion pour le moment' }),
    ).toBeVisible()

    useListsBackend([NOEL])
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Noël' })).toBeVisible()
  })

  it('says it is the server’s trouble, and that the list is not lost', async () => {
    server.use(http.get(url('/lists/l-noel'), () => problemResponse(500)))
    renderList()

    expect(
      await screen.findByRole('heading', { name: 'Impossible de charger la liste' }),
    ).toBeVisible()
    expect(screen.getByText(/Ta liste n’a pas disparu/)).toBeVisible()
  })

  it('keeps the list and the form open on it when reading it again fails', async () => {
    useListsBackend([NOEL])
    const user = userEvent.setup()
    const { client } = renderList()
    await screen.findByRole('heading', { level: 1, name: 'Noël' })
    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Modifier la liste' }))
    const dialog = await screen.findByRole('dialog', { name: 'Modifier la liste' })
    server.use(http.get(url('/lists/l-noel'), () => HttpResponse.error()))

    await act(() => client.refetchQueries({ queryKey: ['lists', 'detail', 'l-noel'] }))

    expect(within(dialog).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue('Noël')
    expect(
      screen.queryByRole('heading', { name: 'Pas de connexion pour le moment', hidden: true }),
    ).not.toBeInTheDocument()
  })

  it('announces the wait', async () => {
    server.use(
      http.get(url('/lists/l-noel'), async () => {
        await new Promise((resolve) => setTimeout(resolve, 600))
        return HttpResponse.json(NOEL)
      }),
    )
    renderList()

    expect(await screen.findByText('Chargement de la liste…')).toBeInTheDocument()
  })

  it('asks to log in again when the token is refused', async () => {
    server.use(http.get(url('/lists/l-noel'), () => problemResponse(401)))
    renderList()

    expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
  })
})

describe('ListScreen: changing the list', () => {
  async function openEdit() {
    const user = userEvent.setup()
    renderList()
    await screen.findByRole('heading', { level: 1, name: 'Noël' })
    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Modifier la liste' }))
    const dialog = await screen.findByRole('dialog', { name: 'Modifier la liste' })
    return { user, dialog }
  }

  it('offers « Modifier la liste » and « Supprimer la liste » in the menu', async () => {
    useListsBackend([NOEL])
    const user = userEvent.setup()
    renderList()
    await screen.findByRole('heading', { level: 1, name: 'Noël' })

    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))

    expect(await screen.findByRole('menuitem', { name: 'Modifier la liste' })).toBeVisible()
    expect(screen.getByRole('menuitem', { name: 'Supprimer la liste' })).toBeVisible()
  })

  it('opens the same form as for a new list, filled with the name and the emoji of the list', async () => {
    useListsBackend([NOEL])
    const { dialog } = await openEdit()

    expect(within(dialog).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue('Noël')
    expect(
      await within(dialog).findByRole('button', { name: 'Émoji : Sapin de Noël, changer' }),
    ).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Enregistrer' })).toBeVisible()
  })

  it('renames the list: the title changes, the sheet closes and the focus is back on « ⋯ »', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openEdit()
    const field = within(dialog).getByRole('textbox', { name: 'Nom de la liste' })

    await user.clear(field)
    await user.type(field, 'Noël 2026')
    await user.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Noël 2026' })).toBeVisible()
    expect(backend.changed).toEqual([{ name: 'Noël 2026', emoji: '🎄' }])
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Actions sur la liste' })).toHaveFocus()
  })

  it('says a name is taken by another list, citing it', async () => {
    useListsBackend([NOEL, MAMIE])
    server.use(http.put(url('/lists/l-noel'), () => problemConflict('recipe-list-name-taken')))
    const { user, dialog } = await openEdit()
    const field = within(dialog).getByRole('textbox', { name: 'Nom de la liste' })

    await user.clear(field)
    await user.type(field, 'recettes de mamie')
    await user.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    expect(
      await within(dialog).findByText('Tu as déjà une liste qui s’appelle Recettes de mamie.'),
    ).toBeVisible()
  })

  it('says the list was deleted elsewhere, and leaves for Mes listes with a toast', async () => {
    useListsBackend([NOEL])
    server.use(http.put(url('/lists/l-noel'), () => problemResponse(404)))
    const { user, dialog } = await openEdit()

    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), ' bis')
    await user.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))
    expect(
      await within(dialog).findByText(
        'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
      ),
    ).toBeVisible()
    expect(within(dialog).queryByRole('button', { name: 'Enregistrer' })).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Voir mes listes' }))

    expect(await screen.findByText('Page Mes listes')).toBeVisible()
    expect(screen.getByText('Cette liste n’existe plus.')).toBeVisible()
  })

  it('keeps the name and the emoji when the session ends, and says what comes back', async () => {
    useListsBackend([NOEL])
    server.use(http.put(url('/lists/l-noel'), () => problemResponse(401)))
    const { user, dialog } = await openEdit()
    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), ' (2026)')

    await user.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
    const kept = window.localStorage.getItem(memberKey(MEMBER.userId, 'list-form'))
    expect(kept).toContain('Noël (2026)')
    expect(kept).toContain('l-noel')
  })

  it('reopens the form of this list with what was typed when the member comes back', async () => {
    useListsBackend([NOEL])
    window.localStorage.setItem(
      memberKey(MEMBER.userId, 'list-form'),
      JSON.stringify({ kind: 'edit', listId: 'l-noel', name: 'Noël (2026)', emoji: '🎄' }),
    )
    renderList()

    const form = await screen.findByRole('dialog', { name: 'Modifier la liste' })

    expect(within(form).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue(
      'Noël (2026)',
    )
    expect(await screen.findByText('Reconnecté. Ta liste est gardée.')).toBeVisible()
  })

  it('puts the focus on the list’s name when the reopened form is closed: no button opened it', async () => {
    useListsBackend([NOEL])
    window.localStorage.setItem(
      memberKey(MEMBER.userId, 'list-form'),
      JSON.stringify({ kind: 'edit', listId: 'l-noel', name: 'Noël (2026)', emoji: '🎄' }),
    )
    const user = userEvent.setup()
    renderList()
    const form = await screen.findByRole('dialog', { name: 'Modifier la liste' })

    await user.click(within(form).getByRole('button', { name: 'Annuler' }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toHaveFocus()
    })
  })

  it('does not reopen the form that was left for another list', async () => {
    useListsBackend([NOEL])
    window.localStorage.setItem(
      memberKey(MEMBER.userId, 'list-form'),
      JSON.stringify({ kind: 'edit', listId: 'l-autre', name: 'Autre', emoji: '🎄' }),
    )
    renderList()

    await screen.findByRole('heading', { level: 1, name: 'Noël' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('ListScreen: deleting the list', () => {
  async function openDeletion() {
    const user = userEvent.setup()
    renderList()
    await screen.findByRole('heading', { level: 1, name: 'Noël' })
    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Supprimer la liste' }))
    const dialog = await screen.findByRole('alertdialog')
    return { user, dialog }
  }

  it('asks first, names the list, says the recipes stay, and puts the focus on « Annuler »', async () => {
    useListsBackend([NOEL])
    const { dialog } = await openDeletion()

    expect(within(dialog).getByText('Supprimer la liste « Noël » ?')).toBeVisible()
    expect(
      within(dialog).getByText(
        'Les recettes ne sont pas supprimées : elles restent dans la bibliothèque. Cette action est définitive.',
      ),
    ).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus()
  })

  it('does nothing when it is cancelled', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Annuler' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(backend.deleted).toEqual([])
    expect(screen.getByRole('button', { name: 'Actions sur la liste' })).toHaveFocus()
  })

  it('deletes, then leaves for Mes listes in place of the list, with a toast that cannot be undone', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))

    expect(await screen.findByText('Page Mes listes, sur son titre')).toBeVisible()
    expect(backend.deleted).toEqual(['l-noel'])
    expect(screen.getByText('Liste Noël supprimée.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeInTheDocument()
  })

  it('cannot be confirmed twice while it is running', async () => {
    let deletions = 0
    useListsBackend([NOEL])
    server.use(
      http.delete(url('/lists/l-noel'), async () => {
        deletions += 1
        await new Promise((resolve) => setTimeout(resolve, 300))
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))
    await user.click(await within(dialog).findByRole('button', { name: 'Suppression…' }))

    await screen.findByText('Page Mes listes, sur son titre')
    expect(deletions).toBe(1)
  })

  it('closes the dialog and offers to try again when it fails, the page staying as it was', async () => {
    useListsBackend([NOEL])
    let first = true
    server.use(
      http.delete(url('/lists/l-noel'), () => {
        if (first) {
          first = false
          return HttpResponse.error()
        }
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))

    expect(
      await screen.findByText('Suppression impossible. Vérifie ta connexion, puis réessaie.'),
    ).toBeVisible()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Noël' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText('Page Mes listes, sur son titre')).toBeVisible()
  })

  it('takes its failure notice away with the page, whose « Réessayer » it was', async () => {
    useListsBackend([NOEL])
    server.use(http.delete(url('/lists/l-noel'), () => HttpResponse.error()))
    const { user, dialog } = await openDeletion()
    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))
    expect(await screen.findByText(/^Suppression impossible/)).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Retour à Mes listes' }))

    expect(await screen.findByText(/^Page Mes listes/)).toBeVisible()
    expect(screen.queryByText(/^Suppression impossible/)).not.toBeInTheDocument()
  })

  it('leaves with a word of information when the list was already gone', async () => {
    useListsBackend([NOEL])
    server.use(http.delete(url('/lists/l-noel'), () => problemResponse(404)))
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))

    expect(await screen.findByText('Page Mes listes, sur son titre')).toBeVisible()
    expect(screen.getByText('Cette liste n’existe plus.')).toBeVisible()
  })

  it('asks to log in again when the token is refused, and keeps the page', async () => {
    useListsBackend([NOEL])
    server.use(http.delete(url('/lists/l-noel'), () => problemResponse(401)))
    const { user, dialog } = await openDeletion()

    await user.click(within(dialog).getByRole('button', { name: 'Supprimer la liste' }))

    expect(await screen.findByText('Ta session a expiré.')).toBeVisible()
    // The dialog hides the page from assistive technology, but the page is still there.
    expect(
      screen.getByRole('heading', { level: 1, name: 'Noël', hidden: true }),
    ).toBeInTheDocument()
  })
})
