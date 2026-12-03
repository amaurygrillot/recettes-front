import {
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query'
import { logger } from '../lib/logger'
import { useObjectUrl } from '../lib/useObjectUrl'
import { api } from './client'
import { ApiRequestError } from './failure'
import { listCoverKeys, listKeys, type CoverVariant, type ListContentFilters } from './listKeys'
import { multipartFileRequest } from './multipartFile'
import { useRecipePages, type RecipePage } from './recipes'
import type { components } from './schema'
import { useSession } from './session'
import { unwrap, unwrapEmpty } from './unwrap'

type Schemas = components['schemas']

export type RecipeList = Schemas['RecipeListResponse']
/** What a list is made of by its owner: the rest (count, photo, mosaic) is the back end's to say. */
export type RecipeListInput = Schemas['RecipeListRequest']

/** The member's lists, sorted by name by the server (50 at most, not paged). */
export function useLists() {
  return useQuery({
    queryKey: listKeys.mine,
    queryFn: ({ signal }) => unwrap(api.GET('/lists', { signal })),
  })
}

/**
 * The same lists, each saying whether it holds the recipe (`containsRecipe`): what « Ajouter à une
 * liste » shows. A recipe that does not exist is a `404`.
 */
export function useListsContaining(recipeId: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: listKeys.containing(recipeId),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/lists', { params: { query: { containing: recipeId } }, signal })),
  })
}

/** Reading one list: the page's query, and the check that follows a refusal. */
function listQuery(id: string) {
  return {
    queryKey: listKeys.detail(id),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      unwrap(api.GET('/lists/{id}', { params: { path: { id } }, signal })),
  }
}

/**
 * One list. Someone else's list and a list that does not exist are both a `404`. Without an id (a page
 * that is not a list's) nothing is asked.
 */
export function useList(id: string | undefined, held = false) {
  return useQuery({
    ...listQuery(id ?? ''),
    // Held (a sheet is open over the page): what is shown stays; only what was never read is asked.
    enabled: (query) => id !== undefined && !(held && query.state.data !== undefined),
  })
}

/** « Mes listes » shows a list that is gone, or a count that is no longer true: it is read again. */
export function rereadLists(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: listKeys.mine })
}

/**
 * Reads the list again to tell whether it is the list that is gone: a `404` on one of its recipes may be
 * about the recipe.
 */
export async function isListGone(queryClient: QueryClient, listId: string): Promise<boolean> {
  try {
    await queryClient.query({ ...listQuery(listId), staleTime: 0, retry: false })
    return false
  } catch (error) {
    return error instanceof ApiRequestError && error.failure.kind === 'not-found'
  }
}

/** The list as the back end has it now; what is cached of it when it cannot be read. */
export async function readListNow(
  queryClient: QueryClient,
  listId: string,
): Promise<RecipeList | undefined> {
  try {
    return await queryClient.query({ ...listQuery(listId), staleTime: 0, retry: false })
  } catch {
    return queryClient.getQueryData<RecipeList>(listKeys.detail(listId))
  }
}

/**
 * The recipes of a list, read through the recipe search (`listId`) so that its sort, its search and
 * its pages are the library's own. Newest added first unless asked otherwise.
 */
export function useListRecipes(
  listId: string,
  filters: ListContentFilters,
  enabled = true,
  held = false,
) {
  const queryClient = useQueryClient()
  const key = listKeys.content(listId, filters)
  // Held (a sheet is open over the page): what is shown stays; only what was never read is asked.
  const kept = held && queryClient.getQueryData(key) !== undefined
  return useRecipePages(key, { ...filters, listId }, enabled && !kept)
}

/** Marks everything about the lists stale: counts, mosaics, contents and « déjà dans cette liste ». */
export function invalidateLists(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: listKeys.all })
}

/** A list the back end just answered is the freshest copy of itself, and the lists around it are stale. */
function cacheSavedList(queryClient: QueryClient, list: RecipeList): void {
  queryClient.setQueryData(listKeys.detail(list.id), list)
  invalidateLists(queryClient)
}

/**
 * A conflict (a name taken, 50 lists reached) or a list that is gone means « Mes listes » shows something
 * that is no longer true: it is read again. The page of a list is left as it is, so that a form open on it
 * can say what happened.
 */
function refreshAfterRefusal(queryClient: QueryClient, error: ApiRequestError): void {
  const { kind } = error.failure
  if (kind !== 'conflict' && kind !== 'not-found') return
  void queryClient.invalidateQueries({ queryKey: listKeys.mine })
  void queryClient.invalidateQueries({ queryKey: listKeys.containingAny })
}

/** In the order the back end gives the lists. */
const byName = (lists: RecipeList[]) =>
  lists.sort((one, other) => one.name.localeCompare(other.name, 'fr'))

export function useCreateList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (list: RecipeListInput) => unwrap(api.POST('/lists', { body: list })),
    onSuccess: (list) => {
      logger.info('A list was created')
      // Its tile is there at once (the focus can go to it), where the server will sort it.
      queryClient.setQueryData<RecipeList[]>(listKeys.mine, (lists) =>
        lists === undefined ? lists : byName([...lists.filter(({ id }) => id !== list.id), list]),
      )
      cacheSavedList(queryClient, list)
    },
    onError: (error) => {
      refreshAfterRefusal(queryClient, error)
    },
  })
}

export interface RecipeListUpdate {
  id: string
  /** Both fields are required: a rename that keeps the emoji sends it again. */
  changes: RecipeListInput
}

export function useUpdateList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, changes }: RecipeListUpdate) =>
      unwrap(api.PUT('/lists/{id}', { params: { path: { id } }, body: changes })),
    onSuccess: (list) => {
      logger.info('A list was changed')
      cacheSavedList(queryClient, list)
    },
    onError: (error) => {
      refreshAfterRefusal(queryClient, error)
    },
  })
}

/** Nothing of a deleted list is shown again: its answer, its recipes and its photos leave the cache. */
function forgetList(queryClient: QueryClient, id: string): void {
  queryClient.removeQueries({ queryKey: listKeys.detail(id) })
  queryClient.removeQueries({ queryKey: listKeys.contentOf(id) })
  queryClient.removeQueries({ queryKey: listCoverKeys.of(id) })
}

/** Deletes the list and its photo, never the recipes it held. */
export function useDeleteList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      unwrapEmpty(api.DELETE('/lists/{id}', { params: { path: { id } } })),
    onSuccess: (_nothing, id) => {
      logger.info('A list was deleted')
      forgetList(queryClient, id)
      invalidateLists(queryClient)
    },
    onError: (error, id) => {
      // Already gone: it leaves the cache like a list that was just deleted.
      if (error.failure.kind === 'not-found') forgetList(queryClient, id)
      refreshAfterRefusal(queryClient, error)
    },
  })
}

export interface ListEntry {
  listId: string
  recipeId: string
}

/** How many recipes a list holds at most. */
export const LIST_RECIPES_MAX = 200

/**
 * Puts a recipe in a list; asking again changes nothing. A list of 200 recipes refuses another with a
 * `409` (`recipe-list-full`), a recipe that was deleted answers `404`.
 */
export function useAddRecipeToList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ listId, recipeId }: ListEntry) =>
      unwrapEmpty(
        api.PUT('/lists/{id}/recipes/{recipeId}', { params: { path: { id: listId, recipeId } } }),
      ),
    onSuccess: () => {
      logger.info('A recipe was added to a list')
      invalidateLists(queryClient)
    },
    // A full list, or one that is gone: « Mes listes » shows something that is no longer true.
    onError: (error) => {
      refreshAfterRefusal(queryClient, error)
    },
  })
}

/**
 * What is cached of the list loses the recipe at once: its card leaves the page and the count goes down as
 * soon as the server has said so, without waiting for everything to be read again.
 */
function takeOutOfCache(
  queryClient: QueryClient,
  entry: ListEntry,
  /** When the list's count had last been read as the removal was sent. */
  countedAt: number | undefined,
): void {
  const { listId } = entry
  dropFromContent(queryClient, entry)
  // A count read again since then may already be without the recipe: it is not lowered a second time.
  const detail = listKeys.detail(listId)
  if (countedAt === undefined) return
  if (queryClient.getQueryState(detail)?.dataUpdatedAt !== countedAt) return
  queryClient.setQueryData<RecipeList>(
    detail,
    (list) =>
      list === undefined ? list : { ...list, recipeCount: Math.max(0, list.recipeCount - 1) },
    // It keeps the date it was read at: another removal on its way has to lower it too.
    { updatedAt: countedAt },
  )
}

/** The recipe leaves the cards that are cached for the list. */
function dropFromContent(queryClient: QueryClient, { listId, recipeId }: ListEntry): void {
  queryClient.setQueriesData<InfiniteData<RecipePage>>(
    { queryKey: listKeys.contentOf(listId) },
    (data) => {
      const held = data?.pages.some((page) => page.content?.some(({ id }) => id === recipeId))
      if (data === undefined || held !== true) return data
      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          content: page.content?.filter(({ id }) => id !== recipeId) ?? [],
          totalElements: Math.max(0, (page.totalElements ?? 1) - 1),
        })),
      }
    },
  )
}

/** Takes a recipe out of a list; the recipe not being there is a success too. */
export function useRemoveRecipeFromList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ listId, recipeId }: ListEntry) =>
      unwrapEmpty(
        api.DELETE('/lists/{id}/recipes/{recipeId}', {
          params: { path: { id: listId, recipeId } },
        }),
      ),
    onMutate: async ({ listId }) => {
      // A read of the list on its way could answer without this removal, and after it was counted.
      await queryClient.cancelQueries({ queryKey: listKeys.detail(listId) })
      return { countedAt: queryClient.getQueryState(listKeys.detail(listId))?.dataUpdatedAt }
    },
    onSuccess: (_nothing, entry, context) => {
      logger.info('A recipe was removed from a list')
      takeOutOfCache(queryClient, entry, context.countedAt)
      invalidateLists(queryClient)
    },
    onError: (error, { listId }) => {
      refreshAfterRefusal(queryClient, error)
      // Gone: its page is read again the next time it is opened.
      if (error.failure.kind !== 'not-found') return
      void queryClient.invalidateQueries({
        queryKey: listKeys.detail(listId),
        refetchType: 'none',
      })
    },
  })
}

/** Changes one row of « Ajouter à une liste »; nothing happens while the rows are not there. */
function changeRow(
  queryClient: QueryClient,
  { listId, recipeId }: ListEntry,
  change: (row: RecipeList) => RecipeList,
): void {
  queryClient.setQueryData<RecipeList[]>(listKeys.containing(recipeId), (rows) =>
    rows?.map((row) => (row.id === listId ? change(row) : row)),
  )
}

/** A list just made, put among the rows where the server will sort it, without the recipe yet. */
export function addListRow(queryClient: QueryClient, recipeId: string, list: RecipeList): void {
  queryClient.setQueryData<RecipeList[]>(listKeys.containing(recipeId), (rows) =>
    rows === undefined
      ? rows
      : byName([...rows.filter((row) => row.id !== list.id), { ...list, containsRecipe: false }]),
  )
}

/** A list another screen filled up: its row says so. */
export function markListFull(queryClient: QueryClient, entry: ListEntry): void {
  changeRow(queryClient, entry, (row) => ({ ...row, recipeCount: LIST_RECIPES_MAX }))
}

/** A list that is gone leaves the rows. */
export function dropListRow(queryClient: QueryClient, { listId, recipeId }: ListEntry): void {
  queryClient.setQueryData<RecipeList[]>(listKeys.containing(recipeId), (rows) =>
    rows?.filter((row) => row.id !== listId),
  )
}

/**
 * « Ajouter à une liste »: puts the recipe in a list (`holds`) or takes it out, and writes the answer into
 * the rows. The pages under the sheet are only marked stale: `settleListChanges` reads them again when
 * the sheet closes, so that a card never leaves under it.
 */
export function useRecipeListToggle(recipeId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ listId, holds }: { listId: string; holds: boolean }) => {
      const options = { params: { path: { id: listId, recipeId } } }
      return unwrapEmpty(
        holds
          ? api.PUT('/lists/{id}/recipes/{recipeId}', options)
          : api.DELETE('/lists/{id}/recipes/{recipeId}', options),
      )
    },
    // A read of the rows on its way could answer without this change, after it was written.
    onMutate: () => queryClient.cancelQueries({ queryKey: listKeys.containing(recipeId) }),
    onSuccess: async (_nothing, { listId, holds }) => {
      logger.info(holds ? 'A recipe was added to a list' : 'A recipe was removed from a list')
      await queryClient.invalidateQueries({ queryKey: listKeys.all, refetchType: 'none' })
      changeRow(queryClient, { listId, recipeId }, (row) =>
        row.containsRecipe === holds
          ? row
          : { ...row, containsRecipe: holds, recipeCount: row.recipeCount + (holds ? 1 : -1) },
      )
    },
    onError: (error) => {
      refreshAfterRefusal(queryClient, error)
    },
  })
}

/**
 * The sheet has closed: what it took out of a list leaves what is on the page at once, with the count its
 * row ended on (the page may have been read again meanwhile: nothing is subtracted twice), and everything
 * about the lists is read again.
 */
export function settleListChanges(queryClient: QueryClient, removed: readonly ListEntry[]): void {
  removed.forEach((entry) => {
    dropFromContent(queryClient, entry)
    const row = queryClient
      .getQueryData<RecipeList[]>(listKeys.containing(entry.recipeId))
      ?.find(({ id }) => id === entry.listId)
    if (row === undefined) return
    queryClient.setQueryData<RecipeList>(listKeys.detail(entry.listId), (list) =>
      list === undefined ? list : { ...list, recipeCount: row.recipeCount },
    )
  })
  invalidateLists(queryClient)
}

export interface ListCoverUpload {
  listId: string
  file: File
  /** Ends the request when the person gives the photo up (the server may already have the file: read the list again). */
  signal?: AbortSignal
}

export function uploadListCover({ listId, file, signal }: ListCoverUpload) {
  logger.info('Uploading the photo of a list', { sizeBytes: file.size })
  return unwrap(
    api.PUT('/lists/{id}/cover', {
      params: { path: { id: listId } },
      ...(signal === undefined ? {} : { signal }),
      ...multipartFileRequest(file),
    }),
  )
}

/**
 * Sets or replaces the photo of a list, answered with the updated list. Fails with `payload-too-large`
 * (413), `invalid-request` (400: not a JPEG or PNG, unreadable, too big in pixels), `rate-limited` (429)
 * and `unavailable` (503), the last two with a delay from the server.
 */
export function useSetListCover() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadListCover,
    onSuccess: (list) => {
      logger.info('The photo of a list was saved')
      cacheSavedList(queryClient, list)
    },
    // Given up, lost or broken: the back end may hold the file all the same.
    onError: (error) => {
      const { kind } = error.failure
      if (kind === 'aborted' || kind === 'network' || kind === 'server-error') {
        invalidateLists(queryClient)
      }
    },
  })
}

/** Removes the photo of a list, answered with the updated list; a list with no photo is a success too. */
export function useRemoveListCover() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (listId: string) =>
      unwrap(api.DELETE('/lists/{id}/cover', { params: { path: { id: listId } } })),
    onSuccess: (list) => {
      logger.info('The photo of a list was removed')
      cacheSavedList(queryClient, list)
    },
  })
}

/** The query of `GET /lists/{id}/cover` in the one order the browser caches by: `v` first, then the variant. */
function coverQuery(version: string, variant: CoverVariant) {
  return variant === 'thumbnail' ? { v: version, variant } : { v: version }
}

/**
 * A `404` for the version of a photo means the list changed since it was read. The list is read again
 * (once) so that whoever shows it learns the new version; if the list still points at this very
 * version, the photo is missing on the server and is shown as absent, never asked for again.
 */
async function photoMissing(
  queryClient: QueryClient,
  listId: string,
  version: string,
): Promise<null> {
  try {
    const list = await queryClient.query({ ...listQuery(listId), staleTime: 0 })
    void queryClient.invalidateQueries({ queryKey: listKeys.mine })
    if (list.coverVersion === version) {
      logger.warn('The photo of a list answers 404 for its current version: shown without it')
    }
  } catch (error) {
    // The list itself is gone or unreachable: the photo is absent either way.
    logger.info('A missing photo could not be explained by its list', {
      reason: error instanceof ApiRequestError ? error.failure.kind : 'unknown',
    })
  }
  return null
}

/** The photo of a list: not there at all, on its way, ready to show, or impossible to show. */
export type ListCover =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'ready'; url: string }
  | { status: 'failed' }

/**
 * The photo of a list, ready for an `<img src>`. `none`: the list has none, or the session is over (a
 * private photo is never shown without a member); `loading`: it is on its way; `failed`: it could not be
 * fetched or is missing on the server (a tile then shows what it would show without a photo). It is
 * fetched with the token (an `<img>` cannot carry it) and shown from an object URL that is revoked
 * as soon as nothing shows it. Revalidation is left to the browser's own cache: no conditional
 * header is ever set here.
 */
export function useListCover(
  list: Pick<RecipeList, 'id' | 'coverVersion'>,
  variant: CoverVariant,
): ListCover {
  const queryClient = useQueryClient()
  const isMember = useSession().status === 'member'
  const version = list.coverVersion
  const { data, status } = useQuery({
    enabled: isMember && version !== null,
    queryKey: listCoverKeys.one(list.id, version ?? '', variant),
    // A version never changes behind its id, so what was fetched stays right.
    staleTime: Infinity,
    queryFn: async ({ signal }) => {
      if (version === null) return null
      try {
        return await unwrap(
          api.GET('/lists/{id}/cover', {
            params: { path: { id: list.id }, query: coverQuery(version, variant) },
            parseAs: 'blob',
            signal,
          }),
        )
      } catch (error) {
        if (error instanceof ApiRequestError && error.failure.kind === 'not-found') {
          return await photoMissing(queryClient, list.id, version)
        }
        throw error
      }
    },
  })
  const url = useObjectUrl(isMember ? data : undefined)
  if (!isMember || version === null) return { status: 'none' }
  if (status === 'error' || (status === 'success' && data === null)) return { status: 'failed' }
  return url === undefined ? { status: 'loading' } : { status: 'ready', url }
}
