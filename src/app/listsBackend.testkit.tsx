import { expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { z } from '../lib/zod'
import { API_BASE_URL } from '../api/apiConfig'
import type { RecipeList } from '../api/lists'
import { sessionStore } from '../api/sessionStore'
import { serveEmojibase } from '../components/EmojiPicker/emojibase.testkit'
import { serveBackend, summary } from '../test/fakeRecipeBackend'
import { aList } from '../test/fakeLists'
import { fakeToken } from '../test/fakeToken'
import { problemResponse } from '../test/problem'
import { server } from '../test/server'

export const MEMBER = { userId: 'u-1', username: 'odile74' }

export function signInAsMember() {
  expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
}

const listBody = z.object({ name: z.string(), emoji: z.string() })
const url = (path: string) => `${API_BASE_URL}${path}`

type Recipe = ReturnType<typeof summary> & { title: string }

export interface ListsBackend {
  lists: RecipeList[]
  /** The recipes of each list, the latest added first. Made up to the list's count unless set. */
  contents: Map<string, Recipe[]>
  /** The bodies the back end received, in order. */
  created: unknown[]
  changed: unknown[]
  deleted: string[]
  /** The query of every search inside a list, in order. */
  recipeQueries: URLSearchParams[]
  /** « listId/recipeId » of every recipe taken out, and of every one put in. */
  removed: string[]
  added: string[]
  /** The lists whose photo was sent, and removed. */
  uploaded: string[]
  unset: string[]
}

function problemConflict(reason: string) {
  return HttpResponse.json(
    {
      status: 409,
      title: 'Conflict',
      detail: 'English words',
      type: `urn:recettes:problem:${reason}`,
    },
    { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

/** The recipes « Recette 1 », « Recette 2 »… of a list that was given only its count. */
export function recipesOf(count: number): Recipe[] {
  return Array.from({ length: count }, (_unused, rank) => ({
    ...summary(`r-${(rank + 1).toString()}`),
    title: `Recette ${(rank + 1).toString()}`,
  }))
}

/**
 * A back end that keeps the member's lists and what they hold, sorts the lists by name as the real one
 * does, and says what it was sent. A search inside a list filters its titles and pages them.
 */
export function useListsBackend(initial: RecipeList[]): ListsBackend {
  // The category tree, the tags and the ingredients that the filters offer.
  serveBackend()
  const backend: ListsBackend = {
    lists: [...initial],
    contents: new Map(),
    created: [],
    changed: [],
    deleted: [],
    recipeQueries: [],
    removed: [],
    added: [],
    uploaded: [],
    unset: [],
  }
  const byName = () => [...backend.lists].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  const find = (id: unknown) => backend.lists.find((candidate) => candidate.id === id)
  const contentOf = (list: RecipeList) => {
    const known = backend.contents.get(list.id) ?? recipesOf(list.recipeCount)
    backend.contents.set(list.id, known)
    return known
  }
  const replace = (list: RecipeList) => {
    backend.lists = backend.lists.map((other) => (other.id === list.id ? list : other))
  }
  server.use(
    http.get('*/recipes', ({ request }) => {
      const query = new URL(request.url).searchParams
      backend.recipeQueries.push(query)
      const list = find(query.get('listId'))
      if (list === undefined) return problemResponse(404)
      const words = query.get('title')?.toLowerCase() ?? ''
      const found = contentOf(list).filter(({ title }) => title.toLowerCase().includes(words))
      const size = Number(query.get('size') ?? 20)
      const number = Number(query.get('page') ?? 0)
      return HttpResponse.json({
        number,
        last: (number + 1) * size >= found.length,
        totalElements: found.length,
        content: found.slice(number * size, (number + 1) * size),
      })
    }),
    http.delete(url('/lists/:id/recipes/:recipeId'), ({ params }) => {
      backend.removed.push(`${String(params.id)}/${String(params.recipeId)}`)
      const list = find(params.id)
      if (list === undefined) return problemResponse(404)
      const rest = contentOf(list).filter(({ id }) => id !== params.recipeId)
      backend.contents.set(list.id, rest)
      replace({ ...list, recipeCount: rest.length })
      return new HttpResponse(null, { status: 204 })
    }),
    http.put(url('/lists/:id/recipes/:recipeId'), ({ params }) => {
      backend.added.push(`${String(params.id)}/${String(params.recipeId)}`)
      const list = find(params.id)
      if (list === undefined) return problemResponse(404)
      const recipeId = String(params.recipeId)
      const held = contentOf(list)
      if (!held.some(({ id }) => id === recipeId)) {
        const back = { ...summary(recipeId), title: `Recette ${recipeId.replace('r-', '')}` }
        backend.contents.set(list.id, [back, ...held])
        replace({ ...list, recipeCount: held.length + 1 })
      }
      return new HttpResponse(null, { status: 204 })
    }),
    // With `containing`, each list says whether it holds that recipe.
    http.get(url('/lists'), ({ request }) => {
      const recipeId = new URL(request.url).searchParams.get('containing')
      if (recipeId === null) return HttpResponse.json(byName())
      return HttpResponse.json(
        byName().map((list) => ({
          ...list,
          containsRecipe: contentOf(list).some(({ id }) => id === recipeId),
        })),
      )
    }),
    // The photo of a list: stored as a new version, removed, and served.
    http.put(url('/lists/:id/cover'), ({ params }) => {
      backend.uploaded.push(String(params.id))
      const current = find(params.id)
      if (current === undefined) return problemResponse(404)
      const list = { ...current, coverVersion: `v${backend.uploaded.length.toString()}` }
      replace(list)
      return HttpResponse.json(list)
    }),
    http.delete(url('/lists/:id/cover'), ({ params }) => {
      backend.unset.push(String(params.id))
      const current = find(params.id)
      if (current === undefined) return problemResponse(404)
      const list = { ...current, coverVersion: null }
      replace(list)
      return HttpResponse.json(list)
    }),
    http.get(
      url('/lists/:id/cover'),
      () => new HttpResponse('photo', { headers: { 'Content-Type': 'image/jpeg' } }),
    ),
    http.get(url('/lists/:id'), ({ params }) => {
      const list = find(params.id)
      return list === undefined ? problemResponse(404) : HttpResponse.json(list)
    }),
    http.post(url('/lists'), async ({ request }) => {
      const body = listBody.parse(await request.json())
      backend.created.push(body)
      const list = aList({ id: `new-${backend.lists.length.toString()}`, ...body })
      backend.lists.push(list)
      return HttpResponse.json(list, { status: 201 })
    }),
    http.put(url('/lists/:id'), async ({ params, request }) => {
      const body = listBody.parse(await request.json())
      backend.changed.push(body)
      const current = find(params.id)
      if (current === undefined) return problemResponse(404)
      const list = { ...current, ...body }
      replace(list)
      return HttpResponse.json(list)
    }),
    http.delete(url('/lists/:id'), ({ params }) => {
      backend.deleted.push(String(params.id))
      backend.lists = backend.lists.filter((candidate) => candidate.id !== params.id)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  serveEmojibase()
  return backend
}

export { problemConflict }
