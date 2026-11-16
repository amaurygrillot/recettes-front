import { expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { z } from 'zod'
import { API_BASE_URL } from '../api/apiConfig'
import type { RecipeList } from '../api/lists'
import { sessionStore } from '../api/sessionStore'
import { serveEmojibase } from '../components/EmojiPicker/emojibase.testkit'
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

export interface ListsBackend {
  lists: RecipeList[]
  /** The bodies the back end received, in order. */
  created: unknown[]
  changed: unknown[]
  deleted: string[]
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

/** A back end that keeps the member's lists, sorts them by name as the real one does, and says what it was sent. */
export function useListsBackend(initial: RecipeList[]): ListsBackend {
  const backend: ListsBackend = { lists: [...initial], created: [], changed: [], deleted: [] }
  const byName = () => [...backend.lists].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  server.use(
    http.get(url('/lists'), () => HttpResponse.json(byName())),
    http.get(url('/lists/:id'), ({ params }) => {
      const list = backend.lists.find((candidate) => candidate.id === params.id)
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
      const index = backend.lists.findIndex((candidate) => candidate.id === params.id)
      const current = backend.lists[index]
      if (current === undefined) return problemResponse(404)
      const list = { ...current, ...body }
      backend.lists[index] = list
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
