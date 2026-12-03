import { act, configure, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { handOverFailedPhoto } from '../../app/ListFormDialog/failedPhoto'
import {
  MEMBER,
  signInAsMember,
  useListsBackend,
  type ListsBackend,
} from '../../app/listsBackend.testkit'
import { aList } from '../../test/fakeLists'
import { fakeToken } from '../../test/fakeToken'
import { holdCoverUploads } from '../../test/holdCoverUploads'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { server } from '../../test/server'
import { renderList } from './list.testkit'

const url = (path: string) => `${API_BASE_URL}${path}`
const COVER = url('/lists/:id/cover')
const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 0 })
const WITH_PHOTO = aList({ ...NOEL, coverVersion: 'v0' })

const photo = () => new File(['x'.repeat(100)], 'sapin.jpg', { type: 'image/jpeg' })

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
  vi.restoreAllMocks()
})

const gallery = () => screen.getByLabelText('Photos à envoyer')

async function openEdit(backend: ListsBackend) {
  const user = userEvent.setup({ applyAccept: false })
  const view = renderList()
  await user.click(await screen.findByRole('button', { name: 'Actions sur la liste' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Modifier la liste' }))
  const dialog = await screen.findByRole('dialog', { name: 'Modifier la liste' })
  return { backend, user, dialog, ...view }
}

const remove = () => screen.findByRole('button', { name: 'Retirer la photo de la liste' })

describe('« Modifier la liste »: the photo', () => {
  it('sends it as soon as it is chosen, and says it is saved', async () => {
    const { backend, user } = await openEdit(useListsBackend([NOEL]))

    expect(
      screen.getByText(
        'La photo est enregistrée dès que tu la choisis. « Annuler » ne la retire pas.',
      ),
    ).toBeVisible()
    await user.upload(gallery(), photo())

    expect(await screen.findByText('Photo de la liste enregistrée.')).toBeVisible()
    expect(backend.uploaded).toEqual(['l-noel'])
    expect(await screen.findByRole('img', { name: 'Photo de la liste' })).toBeVisible()
  })

  it('refuses « Enregistrer » while it is on its way', async () => {
    const { user } = await openEdit(useListsBackend([NOEL]))
    holdCoverUploads()
    await user.upload(gallery(), photo())

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Une photo est encore en cours d’envoi. Réessaie dans un instant.',
    )
    expect(screen.getByRole('dialog', { name: 'Modifier la liste' })).toBeVisible()
  })

  it.each([
    [400, 'Cette photo ne peut pas être lue ou est trop grande. Choisis-en une autre.', undefined],
    [413, '8 Mo maximum', undefined],
    [415, 'Quelque chose s’est mal passé', 'Réessayer'],
    [429, 'Trop d’envois d’affilée, réessaie dans 2 minutes', 'Réessayer dans 2 min'],
    [503, 'Service momentanément saturé, réessaie', 'Réessayer'],
  ])('says what a %i means, with what can help', async (status, words, button) => {
    const { user } = await openEdit(useListsBackend([NOEL]))
    server.use(http.put(COVER, () => problemResponse(status, 'x', { 'Retry-After': '90' })))

    await user.upload(gallery(), photo())

    const alert = await screen.findByRole('alert')
    expect(alert.textContent.replaceAll("'", '’')).toContain(words)
    if (button === undefined) {
      expect(screen.queryByRole('button', { name: /Réessayer/ })).not.toBeInTheDocument()
    } else expect(screen.getByRole('button', { name: button })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choisir une autre photo' })).toBeVisible()
  })

  it.each([
    ['a lost connection', () => HttpResponse.error()],
    ['a request the server gave up on', () => new HttpResponse(null, { status: 408 })],
  ])('reads the list again after %s, and offers to send again', async (_name, answer) => {
    const { backend, user } = await openEdit(useListsBackend([NOEL]))
    let first = true
    server.use(
      http.put(COVER, () => {
        if (!first) return
        first = false
        return answer()
      }),
    )
    await user.upload(gallery(), photo())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    )

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Photo de la liste enregistrée.')).toBeVisible()
    expect(backend.uploaded).toEqual(['l-noel'])
  })

  it('keeps the old photo when the send is given up, and says nothing', async () => {
    const { user } = await openEdit(useListsBackend([NOEL]))
    holdCoverUploads()
    await user.upload(gallery(), photo())

    await user.click(await screen.findByRole('button', { name: 'Annuler l’envoi' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Galerie' })).toBeVisible()
    })
    expect(screen.queryByText('Photo de la liste enregistrée.')).not.toBeInTheDocument()
  })

  it('shows the new photo when a send given up had arrived', async () => {
    const { backend, user } = await openEdit(useListsBackend([NOEL]))
    holdCoverUploads()
    await user.upload(gallery(), photo())
    // The server has the whole file: the list has its photo before the answer is given up.
    backend.lists = [aList({ ...NOEL, coverVersion: 'v9' })]

    await user.click(screen.getByRole('button', { name: 'Annuler l’envoi' }))

    expect(await screen.findByText('Photo de la liste enregistrée.')).toBeVisible()
  })

  it('says the list is gone when the send finds it gone', async () => {
    const { backend, user } = await openEdit(useListsBackend([NOEL]))
    backend.lists = []

    await user.upload(gallery(), photo())

    expect(
      await screen.findByText(
        'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
      ),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Voir mes listes' })).toBeVisible()
    // The banner and its one way out: the photo says nothing more.
    expect(
      screen.queryByRole('button', { name: 'Choisir une autre photo' }),
    ).not.toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Galerie' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Prendre une photo' })).toBeDisabled()
  })

  it('offers nothing about a failed photo once the list is found gone', async () => {
    const backend = useListsBackend([NOEL])
    const { user, dialog } = await openEdit(backend)
    server.use(http.put(COVER, () => problemResponse(503)))
    await user.upload(gallery(), photo())
    await screen.findByRole('button', { name: 'Choisir une autre photo' })
    backend.lists = []

    await user.type(within(dialog).getByRole('textbox', { name: 'Nom de la liste' }), ' 2')
    await user.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByRole('button', { name: 'Voir mes listes' })).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Choisir une autre photo' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Réessayer/ })).not.toBeInTheDocument()
  })

  it('stops showing the send as soon as it is given up while the list is being read', async () => {
    const { user } = await openEdit(useListsBackend([NOEL]))
    let reading = false
    server.use(
      http.put(COVER, () => HttpResponse.error()),
      http.get(url('/lists/l-noel'), async () => {
        reading = true
        await delay(150)
      }),
    )
    await user.upload(gallery(), photo())
    await waitFor(() => {
      expect(reading).toBe(true)
    })

    await user.click(screen.getByRole('button', { name: 'Annuler l’envoi' }))

    expect(screen.queryByRole('button', { name: 'Annuler l’envoi' })).not.toBeInTheDocument()
    await act(() => delay(200))
  })

  it('asks before removing, the safe answer first, then removes', async () => {
    const { backend, user } = await openEdit(useListsBackend([WITH_PHOTO]))

    await user.click(await remove())
    const confirm = await screen.findByRole('alertdialog', {
      // The name has its non-breaking spaces.
      name: /^Retirer la photo de la liste\s«\sNoël\s»\s\?$/,
    })
    expect(within(confirm).getByRole('button', { name: 'Annuler' })).toHaveFocus()
    await user.click(within(confirm).getByRole('button', { name: 'Retirer la photo' }))

    expect(await screen.findByRole('button', { name: 'Galerie' })).toBeVisible()
    expect(backend.unset).toEqual(['l-noel'])
  })

  it('says what the server answered to a removal, not that there is no network', async () => {
    const { user } = await openEdit(useListsBackend([WITH_PHOTO]))
    server.use(http.delete(COVER, () => problemResponse(503, 'x', { 'Retry-After': '10' })))
    await user.click(await remove())
    await user.click(await screen.findByRole('button', { name: 'Retirer la photo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Service momentanément saturé, réessaie',
    )
  })

  it('shows no failure when a removal that seemed lost had arrived', async () => {
    const backend = useListsBackend([WITH_PHOTO])
    const { user } = await openEdit(backend)
    server.use(
      http.delete(COVER, () => {
        backend.lists = [NOEL]
        return HttpResponse.error()
      }),
    )
    await user.click(await remove())
    await user.click(await screen.findByRole('button', { name: 'Retirer la photo' }))

    expect(await screen.findByRole('button', { name: 'Galerie' })).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says a removal did not go through, and tries it again', async () => {
    const { backend, user } = await openEdit(useListsBackend([WITH_PHOTO]))
    let first = true
    server.use(
      http.delete(COVER, () => {
        if (!first) return
        first = false
        return HttpResponse.error()
      }),
    )
    await user.click(await remove())
    await user.click(await screen.findByRole('button', { name: 'Retirer la photo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de joindre le serveur.')

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    await waitFor(() => {
      expect(backend.unset).toEqual(['l-noel'])
    })
  })

  it.each([
    [
      'send',
      'Ta photo n’a pas été envoyée',
      'Reconnecté. Ta photo n’a pas été envoyée : choisis-la de nouveau.',
    ],
    ['removal', 'La photo n’a pas été retirée.', 'Reconnecté. La photo n’a pas été retirée.'],
  ])(
    'says a %s refused by a lost session, and does not send it again',
    async (what, said, toast) => {
      const { user, unmount } = await openEdit(useListsBackend([WITH_PHOTO]))
      let calls = 0
      const refuse = () => {
        calls += 1
        return problemResponse(401)
      }
      server.use(http.put(COVER, refuse), http.delete(COVER, refuse))
      if (what === 'send') await user.upload(gallery(), photo())
      else {
        await user.click(await remove())
        await user.click(await screen.findByRole('button', { name: 'Retirer la photo' }))
      }
      expect(await screen.findByRole('alertdialog')).toHaveTextContent(said)

      // « Se reconnecter » leaves the page, and the login brings back to it.
      unmount()
      act(() => {
        sessionStore.signOut()
        expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
      })
      renderList()

      expect(await screen.findByText(toast)).toBeVisible()
      expect(screen.getByRole('dialog', { name: 'Modifier la liste' })).toBeVisible()
      expect(calls).toBe(1)
    },
  )
})

describe('ListScreen: a list made without its photo', () => {
  it('says so, waits as the server asks, and offers to send it again', async () => {
    const backend = useListsBackend([NOEL])
    handOverFailedPhoto('l-noel', { file: photo(), retry: true, waitSeconds: 12 })
    renderList()

    expect(
      await screen.findByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.'),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Réessayer dans 12 s' })).toBeDisabled()
    expect(backend.uploaded).toEqual([])
  })

  it('offers another photo when the same one cannot be sent', async () => {
    useListsBackend([NOEL])
    const user = userEvent.setup()
    handOverFailedPhoto('l-noel', { file: photo(), retry: false })
    renderList()

    await user.click(await screen.findByRole('button', { name: 'Choisir une autre photo' }))

    expect(await screen.findByRole('dialog', { name: 'Modifier la liste' })).toBeVisible()
  })

  it('keeps its notice under strict mode, which runs every effect twice', async () => {
    configure({ reactStrictMode: true })
    useListsBackend([NOEL])
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    renderList()

    expect(
      await screen.findByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.'),
    ).toBeVisible()
    configure({ reactStrictMode: false })
  })

  it('shows the list gone when sending again finds it gone', async () => {
    const backend = useListsBackend([NOEL])
    const user = userEvent.setup()
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    renderList()
    await screen.findByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.')
    backend.lists = []

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Cette liste n’existe plus' }),
    ).toBeVisible()
  })

  it('says the photo is saved when sending again lost only its answer', async () => {
    const backend = useListsBackend([NOEL])
    server.use(
      http.put(COVER, () => {
        backend.lists = [aList({ ...NOEL, coverVersion: 'v1' })]
        return HttpResponse.error()
      }),
    )
    const user = userEvent.setup()
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    renderList()
    await screen.findByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.')

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Photo de la liste enregistrée.')).toBeVisible()
    expect(
      screen.queryByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.'),
    ).not.toBeInTheDocument()
  })

  it('drops its notice once the list has a photo given another way', async () => {
    const backend = useListsBackend([NOEL])
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    const { user } = await openEdit(backend)
    const notice = 'Ta liste est créée, mais sa photo n’a pas pu être envoyée.'
    expect(screen.getByText(notice)).toBeInTheDocument()

    await user.upload(gallery(), photo())

    await waitFor(() => {
      expect(screen.queryByText(notice)).not.toBeInTheDocument()
    })
  })

  it('says nothing on the page gone to while a lost answer was being checked', async () => {
    useListsBackend([NOEL])
    const user = userEvent.setup()
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    const { router } = renderList()
    const notice = 'Ta liste est créée, mais sa photo n’a pas pu être envoyée.'
    await screen.findByText(notice)
    let reading = false
    server.use(
      http.put(COVER, () => HttpResponse.error()),
      http.get(url('/lists/l-noel'), async () => {
        reading = true
        await delay(150)
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    await waitFor(() => {
      expect(reading).toBe(true)
    })

    await act(() => router.navigate('/'))
    await act(() => delay(250))

    expect(screen.queryByText(notice)).not.toBeInTheDocument()
  })

  it('forgets the photo once the page is left', async () => {
    useListsBackend([NOEL])
    handOverFailedPhoto('l-noel', { file: photo(), retry: true })
    const first = renderList()
    await screen.findByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.')
    first.unmount()

    renderList()
    await screen.findByRole('heading', { level: 1, name: 'Noël' })

    expect(
      screen.queryByText('Ta liste est créée, mais sa photo n’a pas pu être envoyée.'),
    ).not.toBeInTheDocument()
  })
})
