import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import type { WordKind } from '../../api/vocabulary'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { adminUrls, signInAsAdmin } from '../../test/fakeAdmin'
import { TREE } from '../../test/fakeRecipeBackend'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminVocabularyScreen } from './AdminVocabularyScreen'

const url = (kind: WordKind, id = '') => `${API_BASE_URL}/${kind}${id}`
const TAGS = [
  { id: 'rapide', name: 'rapide' },
  { id: 'ete', name: 'été' },
]
const UNITS = [
  { id: 'g', name: 'gramme', abbreviation: 'g', hidden: false },
  { id: 'piece', name: 'pièce', abbreviation: null, hidden: true },
]

/** The back end with its words, and what it was sent. */
function serveWords({ tags = TAGS }: { tags?: typeof TAGS } = {}) {
  const sent: [string, unknown][] = []
  const note = async ({ request }: { request: Request }) => {
    const path = new URL(request.url).pathname.split('/').slice(-2).join('/')
    const body: unknown = request.method === 'DELETE' ? undefined : await request.json()
    sent.push([`${request.method} ${path}`, body])
    return body === undefined
      ? new HttpResponse(null, { status: 204 })
      : HttpResponse.json({ id: 'x', name: 'x' })
  }
  server.use(
    http.get(url('categories', '/hierarchy'), () => HttpResponse.json(TREE)),
    http.get(url('tags'), () => HttpResponse.json(tags)),
    http.get(url('units'), () => HttpResponse.json(UNITS)),
    http.get(adminUrls.vocabularyUsage, () =>
      HttpResponse.json({
        categories: { desserts: 23, tartes: 1 },
        tags: { rapide: 9 },
        units: { g: 71 },
      }),
    ),
    ...(['categories', 'tags', 'units'] as const).flatMap((kind) => [
      http.post(url(kind), note),
      http.put(url(kind, '/:id'), note),
      http.delete(url(kind, '/:id'), note),
    ]),
  )
  return sent
}

function open(kind: WordKind) {
  return renderRoutes(
    [
      {
        path: '*',
        element: (
          <ToastsProvider>
            <AdminVocabularyScreen kind={kind} />
          </ToastsProvider>
        ),
      },
    ],
    '/admin/categories',
  )
}

const sheet = () => within(screen.getByRole('dialog'))

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

describe('the lists', () => {
  it('has the three pages one press away, and says how many recipes use each category', async () => {
    serveWords()
    const { container } = open('categories')
    expect(await screen.findByText('utilisée par 23 recettes')).toBeVisible()
    expect(screen.getByText('utilisée par 1 recette')).toBeVisible()
    expect(screen.getAllByText('pas encore utilisée')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Catégories' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Unités' })).toHaveAttribute(
      'href',
      '/admin/categories/unites',
    )
    await expectNoAccessibilityViolations(container)
  })

  it('is a table on a desktop, with how the units are shortened', async () => {
    installMatchMedia(1280)
    serveWords()
    const { container } = open('units')
    const row = within(await screen.findByRole('row', { name: /gramme/ }))
    expect(row.getByRole('cell', { name: 'g' })).toBeVisible()
    expect(row.getByRole('cell', { name: '71 recettes' })).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })

  it('invites to the first tag', async () => {
    serveWords({ tags: [] })
    open('tags')
    expect(await screen.findByText('Aucun tag')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ajouter un tag' })).toBeVisible()
  })

  it('does not take unknown counts for zero', async () => {
    serveWords()
    server.use(http.get(adminUrls.vocabularyUsage, () => problemResponse(500)))
    open('tags')
    expect(await screen.findByText('La liste ne se charge pas.')).toBeVisible()
    expect(screen.queryByText(/pas encore/)).not.toBeInTheDocument()
  })
})

describe('adding', () => {
  it('adds a category under another', async () => {
    const user = userEvent.setup()
    const sent = serveWords()
    open('categories')
    await user.click(await screen.findByRole('button', { name: 'Ajouter une catégorie' }))
    await user.type(sheet().getByLabelText('Nom'), ' Crumbles ')
    await user.selectOptions(sheet().getByLabelText('Rangée dans'), 'Desserts')
    await user.click(sheet().getByRole('button', { name: 'Ajouter' }))

    expect(await screen.findByText('« Crumbles » est dans la liste.')).toBeVisible()
    expect(sent.map(([, body]) => body)).toEqual([
      { name: 'Crumbles', parentCategoryId: 'desserts' },
    ])
  })

  it('says that a name is taken, as the list writes it', async () => {
    const user = userEvent.setup()
    serveWords()
    server.use(http.post(url('tags'), () => problemResponse(409)))
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Ajouter un tag' }))
    await user.type(sheet().getByLabelText('Nom'), 'Ete{Enter}')
    expect(await sheet().findByText('« été » existe déjà.')).toBeVisible()
    expect(sheet().getByLabelText('Nom')).toHaveValue('Ete')
  })

  it('wants a name', async () => {
    const user = userEvent.setup()
    const sent = serveWords()
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Ajouter un tag' }))
    await user.click(sheet().getByRole('button', { name: 'Ajouter' }))
    expect(sheet().getByText('Écris un nom.')).toBeVisible()
    expect(sent).toEqual([])
  })
})

describe('changing in place', () => {
  it('sends the whole category back, its place included', async () => {
    const user = userEvent.setup()
    const sent = serveWords()
    open('categories')
    await user.click(await screen.findByRole('button', { name: 'Modifier « Tartes »' }))
    const name = screen.getByLabelText('Nouveau nom')
    expect(name).toHaveFocus()
    expect(screen.getByText('1 recette affichera le nouveau nom.')).toBeVisible()
    // Neither itself nor what is under it can hold it.
    expect(screen.queryByRole('option', { name: 'Desserts › Tartes' })).not.toBeInTheDocument()
    await user.clear(name)
    await user.type(name, 'Tartes salées{Enter}')

    expect(await screen.findByText('« Tartes salées » est enregistré.')).toBeVisible()
    expect(sent).toEqual([
      ['PUT categories/tartes', { name: 'Tartes salées', parentCategoryId: 'desserts' }],
    ])
  })

  it('keeps what a unit has and the page does not show', async () => {
    const user = userEvent.setup()
    const sent = serveWords()
    open('units')
    await user.click(await screen.findByRole('button', { name: 'Modifier « pièce »' }))
    await user.type(screen.getByLabelText(/Abrégé/), 'pce')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => {
      expect(sent).toEqual([
        ['PUT units/piece', { name: 'pièce', abbreviation: 'pce', hidden: true }],
      ])
    })
  })

  it('says that somebody else deleted what was being changed', async () => {
    const user = userEvent.setup()
    serveWords()
    server.use(http.put(url('tags', '/:id'), () => problemResponse(404)))
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Modifier « été »' }))
    server.use(http.get(url('tags'), () => HttpResponse.json(TAGS.slice(0, 1))))
    await user.type(screen.getByLabelText('Nouveau nom'), ' indien')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText(/« été » n’existe plus/)).toBeVisible()
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Modifier « été »' })).not.toBeInTheDocument()
    })
  })

  it('gives up with Escape, and the keyboard is back on the line', async () => {
    const user = userEvent.setup()
    serveWords()
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Modifier « rapide »' }))
    await user.keyboard('x{Escape}')
    expect(screen.getByText('rapide')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Modifier « rapide »' })).toHaveFocus()
  })

  it('keeps what was typed when it fails', async () => {
    const user = userEvent.setup()
    serveWords()
    server.use(http.put(url('tags', '/:id'), () => problemResponse(500)))
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Modifier « rapide »' }))
    await user.keyboard(' et bon{Enter}')
    expect(await screen.findByText(/Le nom n’a pas été enregistré/)).toBeVisible()
    expect(screen.getByLabelText('Nouveau nom')).toHaveValue('rapide et bon')
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeVisible()
  })
})

describe('deleting', () => {
  it('says how many recipes lose the tag, then deletes it', async () => {
    const user = userEvent.setup()
    const sent = serveWords()
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Supprimer « rapide »' }))
    expect(sheet().getByText(/9 recettes perdent ce tag/)).toBeVisible()
    await user.click(sheet().getByRole('button', { name: 'Supprimer le tag' }))
    expect(await screen.findByText('« rapide » n’est plus dans la liste.')).toBeVisible()
    expect(sent).toEqual([['DELETE tags/rapide', undefined]])
  })

  it.each([
    ['units', 'gramme', /71 recettes utilisent « gramme »/],
    ['categories', 'Desserts', /D’autres catégories sont rangées dans « Desserts »/],
  ] as const)('explains why one of the %s has to stay', async (kind, name, reason) => {
    const user = userEvent.setup()
    serveWords()
    open(kind)
    await user.click(await screen.findByRole('button', { name: `Supprimer « ${name} »` }))
    expect(await screen.findByText(reason)).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says that a unit was put to use meanwhile', async () => {
    const user = userEvent.setup()
    serveWords()
    server.use(http.delete(url('units', '/:id'), () => problemResponse(409)))
    open('units')
    await user.click(await screen.findByRole('button', { name: 'Supprimer « pièce »' }))
    await user.click(sheet().getByRole('button', { name: 'Supprimer l’unité' }))
    expect(await screen.findByText(/Une recette utilise « pièce »/)).toBeVisible()
  })

  it('says that somebody else already deleted it', async () => {
    const user = userEvent.setup()
    serveWords()
    server.use(http.delete(url('tags', '/:id'), () => problemResponse(404)))
    open('tags')
    await user.click(await screen.findByRole('button', { name: 'Supprimer « été »' }))
    await user.click(sheet().getByRole('button', { name: 'Supprimer le tag' }))
    expect(await screen.findByText(/« été » n’existe plus/)).toBeVisible()
  })
})
