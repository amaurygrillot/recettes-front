import { useState } from 'react'
import type { ApiFailure } from '../api/failure'
import type { ListContentFilters } from '../api/listKeys'
import { useListRecipes } from '../api/lists'
import { useHiddenPictures } from '../api/media'
import { useRecipeSearch, type RecipeSearchFilters, type useRecipePages } from '../api/recipes'
import type { LoadMoreState } from '../components/LoadMore/LoadMore'
import { logger } from '../lib/logger'
import { nextPageFailureText } from './failureMessage'
import { hiddenCoversOf, recipeCardsOf, type RecipeEntry } from './recipeCards'

export const FEED_PAGE_SIZE = 20

/** What a list of recipes shows, as one state: the component switches on `status` and nothing else. */
export type RecipeFeed =
  | { status: 'loading' }
  | { status: 'failed'; failure: ApiFailure; retry: () => void }
  | { status: 'empty'; refresh: () => void; refreshing: boolean; updating: boolean }
  | {
      status: 'ready'
      recipes: readonly RecipeEntry[]
      total: number
      more: LoadMoreState
      /** How many recipes the last « Voir plus » added, to announce them. */
      lastBatch: number | undefined
      /** The criteria changed and the list shown is still the previous answer. */
      updating: boolean
      /** Why the next page did not come, when it did not. */
      moreFailure?: ApiFailure | undefined
    }

/** The cards a feed shows: none when nothing was found, unknown while it loads or after it failed. */
export function shownRecipes(feed: RecipeFeed): readonly RecipeEntry[] | undefined {
  if (feed.status === 'ready') return feed.recipes
  return feed.status === 'empty' ? NONE : undefined
}

const NONE: readonly RecipeEntry[] = []

/**
 * A list of recipes, a page of 20 at a time, newest first unless the filters say otherwise (home,
 * search, « Mes recettes »). When the filters change the previous answer stays on screen,
 * flagged `updating`, until the new one arrives: typing never blanks the page. A feed that is not
 * `enabled` asks nothing, and is not to be shown.
 */
export function useRecipeFeed(filters: RecipeSearchFilters, { enabled = true } = {}): RecipeFeed {
  const query = useRecipeSearch(
    {
      sortBy: 'CREATED_AT',
      direction: 'DESC',
      ...filters,
      size: FEED_PAGE_SIZE,
    },
    enabled,
  )
  return useFeedOf(query)
}

/** The same, for the recipes of one of the member's lists, the latest added first unless asked otherwise. */
export function useListFeed(
  listId: string,
  filters: ListContentFilters,
  { enabled = true, held = false } = {},
): RecipeFeed {
  const query = useListRecipes(
    listId,
    { sortBy: 'ADDED_AT', direction: 'DESC', ...filters, size: FEED_PAGE_SIZE },
    enabled,
    held,
  )
  return useFeedOf(query)
}

/** The pages of an answer as a feed. */
function useFeedOf(query: ReturnType<typeof useRecipePages>): RecipeFeed {
  const [lastBatch, setLastBatch] = useState<number | undefined>()
  // « Voir plus » was pressed while the pages shown were on their way again: the next one waits for them.
  const [waiting, setWaiting] = useState(false)
  const { data } = query
  const updating = query.isPlaceholderData
  // A hidden recipe's card shows its photos once they are read: the others do not wait for them.
  const hiddenPictures = useHiddenPictures(data === undefined ? [] : hiddenCoversOf(data.pages))

  if (data === undefined) {
    if (!query.isError) return { status: 'loading' }
    const retry = () => {
      logger.info('Trying the recipe list again')
      void query.refetch()
    }
    return { status: 'failed', failure: query.error.failure, retry }
  }

  const recipes = recipeCardsOf(data.pages, hiddenPictures.urlOf)
  // Nothing to show is only « empty » when the API has nothing more to give either.
  if (recipes.length === 0 && !query.hasNextPage) {
    const refresh = () => {
      logger.info('Refreshing the empty recipe list')
      void query.refetch()
    }
    return { status: 'empty', refresh, refreshing: query.isFetching && !updating, updating }
  }

  const total = Math.max(recipes.length, data.pages.at(-1)?.totalElements ?? 0)

  async function loadMore() {
    logger.debug('Loading more recipes', { loaded: recipes.length })
    setLastBatch(undefined)
    // Pages already shown may be on their way again (a recipe left a list): the next one is counted after them.
    if (query.isFetching) {
      setWaiting(true)
      await query.refetch({ cancelRefetch: false })
      setWaiting(false)
    }
    const shown = data?.pages.length ?? 0
    const result = await query.fetchNextPage()
    // Reading again may have left nothing more to ask for: then nothing was added.
    if (result.isSuccess && result.data.pages.length > shown) {
      setLastBatch(result.data.pages.at(-1)?.content?.length)
    }
  }

  const loadMoreFailure = query.isFetchNextPageError ? query.error.failure : undefined
  let more: LoadMoreState = { status: 'exhausted' }
  if (loadMoreFailure !== undefined) {
    more = {
      status: 'failed',
      message: nextPageFailureText(loadMoreFailure),
      retry: () => void loadMore(),
    }
  } else if (waiting || query.isFetchingNextPage) {
    const remaining = total - recipes.length
    more = {
      status: 'loading',
      incoming: remaining > 0 ? Math.min(FEED_PAGE_SIZE, remaining) : FEED_PAGE_SIZE,
    }
  } else if (query.hasNextPage) {
    more = { status: 'available', load: () => void loadMore() }
  }

  return {
    status: 'ready',
    recipes,
    total,
    more,
    lastBatch,
    updating,
    moreFailure: loadMoreFailure,
  }
}
