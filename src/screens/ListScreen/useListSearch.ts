import { useEffect } from 'react'
import type { RecipeList } from '../../api/lists'
import { toRecipeFilters } from '../../app/recipeSearch/recipeFilters'
import { useSearchFilters } from '../../app/recipeSearch/useSearchFilters'
import { isNarrowed } from '../../app/searchCriteria'
import { useListFeed } from '../../app/useRecipeFeed'
import { logger } from '../../lib/logger'

/**
 * The recipes of a list's page, from the address and the API: the criteria and their filters, and the
 * answer. A list without recipes asks nothing. When reading them says the list is not there any more,
 * the list itself is read again (`onGone`, which must not change from one render to the next), and the
 * page says what became of it.
 */
export function useListSearch(list: RecipeList, onGone: () => unknown, held: boolean) {
  const filters = useSearchFilters({ showAuthor: true })
  // Under « Ajouter à une liste » the cards stay, even if the list is found to hold none.
  const empty = !held && list.recipeCount === 0
  const feed = useListFeed(
    list.id,
    toRecipeFilters(filters.criteria, { kind: 'list', listId: list.id }),
    { enabled: !empty, held },
  )
  const failure = feed.status === 'failed' ? feed.failure : undefined
  const nextFailure = feed.status === 'ready' ? feed.moreFailure : undefined
  const gone = (failure ?? nextFailure)?.kind === 'not-found'

  useEffect(() => {
    if (!gone) return
    logger.warn('The recipes of a list that is not there were asked for')
    void onGone()
  }, [gone, onGone])

  return { ...filters, feed, empty, narrowed: isNarrowed(filters.criteria) }
}

export type ListSearch = ReturnType<typeof useListSearch>
