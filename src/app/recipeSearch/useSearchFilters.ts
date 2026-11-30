import { useIngredientNames } from '../../api/ingredients'
import { activeFilterCount, type SearchCriteria } from '../searchCriteria'
import { useSearchCriteria } from '../useSearchCriteria'
import { activeFiltersOf } from './activeFilters'
import { NO_FILTERS, type FilterChoices } from './filterChoices'
import { useDropUnknownTags } from './useDropUnknownTags'
import { useFilterOptions } from './useFilterOptions'

/**
 * What a page of results (a search, a list) holds besides its recipes: the criteria in its address and the
 * ways to change them, what the filters can be chosen among, and the chips of the filters in force.
 */
export function useSearchFilters({ showAuthor }: { showAuthor: boolean }) {
  const { criteria: requested, sorts, update } = useSearchCriteria()
  // Where the author is a given (« Mes recettes »), a name in the address is ignored, as it is for the API.
  const criteria: SearchCriteria = showAuthor ? requested : { ...requested, author: '' }
  const options = useFilterOptions()
  const ingredientNames = useIngredientNames(criteria.ingredientIds)

  const changeFilters = (changes: Partial<FilterChoices>) => {
    update(changes)
  }
  useDropUnknownTags(requested.tagIds, options, changeFilters)

  return {
    criteria,
    sorts,
    options,
    showAuthor,
    hasFilters: activeFilterCount(criteria) > 0,
    activeFilters: activeFiltersOf(criteria, options, ingredientNames, changeFilters, showAuthor),
    changeFilters,
    /** Takes away the word searched and every filter: only the order stays. */
    clearSearch: () => {
      update({ query: '', ...NO_FILTERS })
    },
    changeSort: (sort: SearchCriteria['sort']) => {
      update({ sort })
    },
  }
}

export type SearchFilters = ReturnType<typeof useSearchFilters>
