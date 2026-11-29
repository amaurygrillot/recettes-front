import { toRecipeFilters, type SearchScope } from '../../app/recipeSearch/recipeFilters'
import { useSearchFilters } from '../../app/recipeSearch/useSearchFilters'
import { isNarrowed } from '../../app/searchCriteria'
import { useRecipeFeed } from '../../app/useRecipeFeed'

/** The searches of this screen: everybody's recipes, or the member's own. */
export type PageScope = Extract<SearchScope, { kind: 'all' | 'mine' }>

/**
 * Everything the search page shows, from the address and the API: the criteria and their filters, and
 * the answer. The layouts only place it.
 */
export function useSearchPage(scope: PageScope) {
  const filters = useSearchFilters({ showAuthor: scope.kind === 'all' })
  // Nothing to search for (every filter taken off a results page): the page invites to search, it lists nothing.
  const searching = scope.kind === 'mine' || isNarrowed(filters.criteria)
  const feed = useRecipeFeed(toRecipeFilters(filters.criteria, scope), { enabled: searching })

  return { ...filters, searching, feed }
}

export type SearchPage = ReturnType<typeof useSearchPage>
