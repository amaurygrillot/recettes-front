import type { ReactNode } from 'react'
import type { ApiFailure } from '../../../api/failure'
import type { RecipeList } from '../../../api/lists'
import { feedFailureText } from '../../../app/failureMessage'
import { FiltersColumn } from '../../../app/recipeSearch/FiltersColumn/FiltersColumn'
import { NO_FILTERS } from '../../../app/recipeSearch/filterChoices'
import { ResultsBar } from '../../../app/recipeSearch/ResultsBar/ResultsBar'
import { SearchResults } from '../../../app/recipeSearch/SearchResults/SearchResults'
import { strings as searchStrings } from '../../../app/recipeSearch/strings'
import { SearchEntryField } from '../../../app/SearchEntryField'
import { activeFilterCount } from '../../../app/searchCriteria'
import { useSearchOverlay } from '../../../app/useSearchOverlay'
import { ActiveFilters } from '../../../components/ActiveFilters/ActiveFilters'
import { FiltersButton } from '../../../components/FiltersButton/FiltersButton'
import type { RecipeCardModel } from '../../../components/RecipeCard/RecipeCard'
import { useLayoutKind } from '../../../lib/useLayoutKind'
import { strings } from '../strings'
import type { ListSearch } from '../useListSearch'
import { EmptyList } from './EmptyList'
import { NoResult } from './NoResult'

/** The list's own words for a lost connection and a broken server; what was refused says why. */
function failureText(failure: ApiFailure) {
  if (failure.kind === 'network') return strings.failure.network
  if (failure.kind === 'server-error') return strings.failure.other
  return feedFailureText(failure)
}

export interface ListContentProps {
  list: RecipeList
  search: ListSearch
  /** What goes under each card while the list is managed. */
  below?: ((recipe: RecipeCardModel) => ReactNode) | undefined
  /** « Tout effacer » is about to take its own button off the page: the focus has to go elsewhere. */
  onClearing: () => void
}

/**
 * The recipes of a list that has some: a page of results whose locked criterion is the list. On a phone the
 * field, « Filtres », the chips and the results line stay at the top while the cards go by; a tablet has its
 * field in the header; a desktop has the filters in a column beside the cards.
 */
export function ListContent({ list, search, below, onClearing }: ListContentProps) {
  const layout = useLayoutKind()
  const openSearch = useSearchOverlay()
  const { criteria, feed } = search
  const clearFilters = () => {
    onClearing()
    search.changeFilters(NO_FILTERS)
  }
  const clearSearch = () => {
    onClearing()
    search.clearSearch()
  }
  const filtersButton = (
    <FiltersButton
      count={activeFilterCount(criteria)}
      labelled={layout === 'tablet'}
      onOpen={() => {
        openSearch({ focus: 'filters' })
      }}
    />
  )
  const chips = (
    <ActiveFilters
      filters={search.activeFilters}
      locked={{ label: list.name, lockedPrefix: searchStrings.active.lockedList }}
      leading={layout === 'tablet' ? filtersButton : undefined}
      onClearAll={clearFilters}
    />
  )
  const bar = (
    <ResultsBar
      feed={feed}
      sort={criteria.sort}
      sorts={search.sorts}
      onSortChange={search.changeSort}
      sortAsList={layout === 'desktop'}
      sortTitle={strings.results.sortTitle}
      countOf={
        search.narrowed ? (found) => strings.results.found(found, list.recipeCount) : undefined
      }
    />
  )
  const results = (
    <SearchResults
      feed={feed}
      empty={
        // Nothing found without a criterion: the list has no recipe after all.
        search.narrowed ? (
          <NoResult words={criteria.query.trim()} list={list.name} onClear={clearSearch} />
        ) : (
          <EmptyList />
        )
      }
      failureText={failureText}
      failureOutline="dashed"
      failureMascot="large"
      below={below}
      desktopColumns={layout === 'desktop' ? 3 : 4}
    />
  )

  if (layout === 'desktop') {
    return (
      <div className="grid grid-cols-12 items-start gap-6">
        <div className="col-span-3">
          <FiltersColumn
            criteria={criteria}
            options={search.options}
            showAuthor
            onChange={search.changeFilters}
          />
        </div>
        <div className="col-span-9 flex flex-col gap-3.5">
          {chips}
          {bar}
          {results}
        </div>
      </div>
    )
  }
  return (
    <>
      {/* It takes the page's gap above it, to stand 10 px under the header and keep them when stuck. */}
      <div className="sticky top-0 z-10 -mx-4 -mt-4 flex flex-col gap-2.5 bg-paper-100 px-4 pt-2.5 shadow-under tablet:-mx-8 tablet:px-8 short:static">
        {layout === 'phone' && (
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <SearchEntryField />
            </div>
            {filtersButton}
          </div>
        )}
        {chips}
        {bar}
      </div>
      {/* 6 px under the sort. What takes the focus here is brought into view below the block, not under it. */}
      <div className="-mt-2.5 [&_:is(a,button)]:scroll-mt-60 short:[&_:is(a,button)]:scroll-mt-0">
        {results}
      </div>
    </>
  )
}
