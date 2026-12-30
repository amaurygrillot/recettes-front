import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { takeFailedPhoto } from '../../app/ListFormDialog/failedPhoto'
import { MEMBER, signInAsMember, useListsBackend } from '../../app/listsBackend.testkit'
import { aList } from '../../test/fakeLists'
import { fakeToken } from '../../test/fakeToken'
import { holdCoverUploads } from '../../test/holdCoverUploads'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { server } from '../../test/server'
import { renderLists } from './lists.testkit'

const url = (path: string) => `${API_BASE_URL}${path}`
const COVER = url('/lists/:id/cover')

const photo = (type = 'image/jpeg') => new File(['x'.repeat(100)], 'gateau.jpg', { type })

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
  vi.restoreAllMocks()
})

const dialog = () => screen.findByRole('dialog', { name: 'Nouvelle liste' })
const gallery = () => screen.getByLabelText('Photos à envoyer')

async function openWithName() {
  const user = userEvent.setup({ applyAccept: false })
  const view = renderLists('/mes-listes')
  await user.click(await screen.findByRole('button', { name: 'Créer ma première liste' }))
  await user.type(
    within(await dialog()).getByRole('textbox', { name: 'Nom de la liste' }),
    'Mes gâteaux',
  )
  return { user, ...view }
}

const create = () => screen.getByRole('button', { name: 'Créer la liste' })

it('reads the photo of a hidden recipe with the token once its public address is refused', async () => {
  useListsBackend([aList({ id: 'l-1', name: 'Noël', recipeCoverMediaIds: ['seen', 'hidden'] })])
  const tokens: (string | null)[] = []
  server.use(
    http.get(url('/media/hidden'), ({ request }) => {
      tokens.push(request.headers.get('Authorization'))
      return HttpResponse.arrayBuffer(new ArrayBuffer(4), {
        headers: { 'Content-Type': 'image/jpeg' },
      })
    }),
  )
  const { container } = renderLists('/mes-listes')
  await screen.findByRole('link', { name: /Noël/ })
  const picture = container.querySelector('img[src*="/media/hidden"]')
  if (picture === null) throw new Error('No picture')

  fireEvent.error(picture)

  await waitFor(() => {
    expect(container.querySelector('img[src^="blob:"]')).toBeInTheDocument()
  })
  expect(container.querySelector('img[src*="/media/seen"]')).toBeInTheDocument()
  expect(tokens).toEqual([expect.stringMatching(/^Bearer /)])
})

describe('« Nouvelle liste » with a photo', () => {
  it('keeps the photo in the page until the list is made, then sends it and opens the list', async () => {
    const backend = useListsBackend([])
    const { user, router } = await openWithName()

    await user.upload(gallery(), photo())
    expect(await screen.findByRole('img', { name: 'Photo de la liste' })).toBeVisible()
    expect(screen.getByText('La photo sera envoyée quand tu créeras la liste.')).toBeVisible()
    expect(backend.uploaded).toEqual([])
    await user.click(create())

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/mes-listes/new-0')
    })
    expect(backend.uploaded).toEqual(['new-0'])
  })

  it.each([
    ['a format the server does not take', photo('image/heic'), 'JPEG ou PNG uniquement'],
    [
      'a file as big as the limit',
      Object.defineProperty(photo(), 'size', { value: 8_387_584 }),
      '8 Mo maximum',
    ],
  ])('refuses %s before anything is sent, and keeps nothing', async (_name, file, words) => {
    useListsBackend([])
    const { user } = await openWithName()

    await user.upload(gallery(), file)

    expect(await screen.findByRole('alert')).toHaveTextContent(words)
    expect(screen.queryByRole('img', { name: 'Photo de la liste' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choisir une autre photo' })).toBeVisible()
  })

  it('can be closed while the photo goes: the send is given up and the list says it has none', async () => {
    useListsBackend([])
    holdCoverUploads()
    const { user, router } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())
    await screen.findByRole('button', { name: 'Envoi de la photo…' })

    await user.click(screen.getByRole('button', { name: 'Fermer' }))

    expect(
      await screen.findByText(
        'Liste Mes gâteaux créée, sans sa photo. Tu pourras l’ajouter en modifiant la liste.',
      ),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe('/mes-listes')
    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Mes gâteaux, aucune recette' })).toHaveFocus()
    })
  })

  it('stays on the list it made when the send is given up, so that it is not made twice', async () => {
    const backend = useListsBackend([])
    holdCoverUploads()
    const { user } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())

    await user.click(await screen.findByRole('button', { name: 'Annuler l’envoi' }))

    expect(await screen.findByRole('dialog', { name: 'Modifier la liste' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(backend.created).toHaveLength(1)
  })

  it('opens the list when its photo is refused, with the way to send it again', async () => {
    const backend = useListsBackend([])
    let first = true
    server.use(
      http.put(COVER, () => {
        if (!first) return
        first = false
        return problemResponse(503, 'busy', { 'Retry-After': '10' })
      }),
    )
    const { user, router } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/mes-listes/new-0')
    })
    expect(backend.uploaded).toEqual([])
    // The file is handed over in memory: the history entry holds nothing of it.
    expect(router.state.location.state).toEqual({ focusTitle: true })
    expect(takeFailedPhoto('new-0')).toMatchObject({ retry: true })
  })

  it('opens the list as made with its photo when a send that seemed lost had arrived', async () => {
    const backend = useListsBackend([])
    server.use(
      http.put(COVER, () => {
        backend.lists = backend.lists.map((list) => ({ ...list, coverVersion: 'v1' }))
        return HttpResponse.error()
      }),
    )
    const { user, router } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/mes-listes/new-0')
    })
    expect(takeFailedPhoto('new-0')).toBeUndefined()
  })

  it('stays where the member went when the page is left while a refused send is read', async () => {
    useListsBackend([])
    server.use(http.put(COVER, () => HttpResponse.error()))
    const { user, router } = await openWithName()
    await user.upload(gallery(), photo())
    server.use(
      http.get(url('/lists/new-0'), async () => {
        await delay(150)
      }),
    )
    await user.click(create())
    await waitFor(() => {
      expect(screen.getByText('Envoi de la photo…', { selector: 'p' })).toBeVisible()
    })
    // Nothing to press while the list is read to know what happened.
    await act(() => delay(30))
    expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument()

    await act(() => router.navigate('/'))
    await act(() => delay(250))

    expect(router.state.location.pathname).toBe('/')
  })

  it('comes back to the list it made, never to « Nouvelle liste », after a lost session', async () => {
    const backend = useListsBackend([])
    const held = holdCoverUploads()
    const { user, unmount } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())
    await user.click(await screen.findByRole('button', { name: 'Annuler l’envoi' }))
    await screen.findByRole('dialog', { name: 'Modifier la liste' })
    held.mockRestore()
    server.use(http.put(COVER, () => problemResponse(401)))
    await user.upload(gallery(), photo())
    await screen.findByRole('alertdialog')

    unmount()
    act(() => {
      sessionStore.signOut()
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })
    renderLists('/mes-listes')

    const reopened = await screen.findByRole('dialog', { name: 'Modifier la liste' })
    expect(within(reopened).getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue(
      'Mes gâteaux',
    )
    expect(screen.queryByRole('dialog', { name: 'Nouvelle liste' })).not.toBeInTheDocument()
    expect(backend.created).toHaveLength(1)
  })

  it('comes back there after a second lost session, and says the list gone if it went', async () => {
    const backend = useListsBackend([])
    const held = holdCoverUploads()
    const first = await openWithName()
    await first.user.upload(gallery(), photo())
    await first.user.click(create())
    await first.user.click(await screen.findByRole('button', { name: 'Annuler l’envoi' }))
    await screen.findByRole('dialog', { name: 'Modifier la liste' })
    held.mockRestore()
    server.use(http.put(COVER, () => problemResponse(401)))

    // Two sessions lost in a row, each one from the form as it came back.
    let view: { unmount: () => void } = first
    for (let session = 0; session < 2; session += 1) {
      await first.user.upload(gallery(), photo())
      await screen.findByRole('alertdialog')
      view.unmount()
      act(() => {
        sessionStore.signOut()
        expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
      })
      view = renderLists('/mes-listes')
      await screen.findByRole('dialog', { name: 'Modifier la liste' })
    }
    backend.lists = []

    await first.user.type(screen.getByRole('textbox', { name: 'Nom de la liste' }), ' 2')
    await first.user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(
      await screen.findByText(
        'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
      ),
    ).toBeVisible()
    expect(screen.getByRole('dialog', { name: 'Modifier la liste' })).toBeVisible()
  })

  it('keeps the name but not the file when the session ends before the list is made', async () => {
    useListsBackend([])
    server.use(http.post(url('/lists'), () => problemResponse(401)))
    const { user, unmount } = await openWithName()
    await user.upload(gallery(), photo())
    await user.click(create())
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'Ta liste est gardée, mais pas ta photo.',
    )

    // « Se reconnecter » leaves the page, and the login brings back to it.
    unmount()
    act(() => {
      sessionStore.signOut()
      expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    })
    renderLists('/mes-listes')

    expect(
      await screen.findByText('Ta photo n’a pas pu être gardée. Choisis-la de nouveau.'),
    ).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Nom de la liste' })).toHaveValue('Mes gâteaux')
    expect(screen.queryByRole('img', { name: 'Photo de la liste' })).not.toBeInTheDocument()
  })
})
