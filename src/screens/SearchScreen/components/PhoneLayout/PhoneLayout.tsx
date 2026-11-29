import { paths } from '../../../../app/paths'
import { activeFilterCount } from '../../../../app/searchCriteria'
import { CarnetSegments } from '../../../../components/CarnetSegments/CarnetSegments'
import { SearchEntryField } from '../../../../app/SearchEntryField'
import { useSearchOverlay } from '../../../../app/useSearchOverlay'
import { TABLET_QUERY } from '../../../../lib/breakpoints'
import { useMediaQuery } from '../../../../lib/useMediaQuery'
import { NO_FILTERS } from '../../../../app/recipeSearch/filterChoices'
import { ResultsBar } from '../../../../app/recipeSearch/ResultsBar/ResultsBar'
import { SearchResults } from '../../../../app/recipeSearch/SearchResults/SearchResults'
import { strings as searchStrings } from '../../../../app/recipeSearch/strings'
import { ActiveFilters } from '../../../../components/ActiveFilters/ActiveFilters'
import { FiltersButton } from '../../../../components/FiltersButton/FiltersButton'
import { strings } from '../../strings'
import type { PageScope, SearchPage } from '../../useSearchPage'
import { SearchEmpty } from '../SearchEmpty/SearchEmpty'
import { SearchInvitation } from '../SearchInvitation/SearchInvitation'

export interface PhoneLayoutProps {
  page: SearchPage
  scope: PageScope
}

/**
 * The results page on a phone and a tablet: a header that stays at the top (the field and « Filtres », which
 * open the search over the page, the filters in force, the count and the sort), the results below it. With
 * nothing left to search for it invites to search instead.
 */
export function PhoneLayout({ page, scope }: PhoneLayoutProps) {
  const { criteria, feed, activeFilters, hasFilters, searching } = page
  const labelled = useMediaQuery(TABLET_QUERY)
  const openSearch = useSearchOverlay()
  const mine = scope.kind === 'mine'

  return (
    <main className="pb-8">
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2.5 bg-paper-100 px-4 pt-4 shadow-paper tablet:-mx-8 tablet:px-8">
        {mine ? (
          // The segments are under the title on a phone and beside it from a tablet.
          <div className="flex flex-col gap-2.5 tablet:flex-row tablet:flex-wrap tablet:items-center">
            <h1 className="font-title text-page-title text-ink-900">{strings.titles.mine}</h1>
            <CarnetSegments
              current="recipes"
              recipesPath={paths.myRecipes}
              listsPath={paths.myLists}
            />
          </div>
        ) : (
          <h1 className="sr-only">{strings.titles.search}</h1>
        )}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <SearchEntryField />
          </div>
          <FiltersButton
            count={activeFilterCount(criteria)}
            labelled={labelled}
            onOpen={() => {
              openSearch({ focus: 'filters' })
            }}
          />
        </div>
        <ActiveFilters
          filters={activeFilters}
          locked={
            mine ? { label: strings.locked.mine, lockedLabel: strings.locked.said } : undefined
          }
          onClearAll={() => {
            page.changeFilters(NO_FILTERS)
          }}
        />
        {searching && (
          <ResultsBar
            feed={feed}
            sort={criteria.sort}
            sorts={page.sorts}
            onSortChange={page.changeSort}
            sortAsList={false}
            countOf={searchStrings.results.count}
          />
        )}
      </div>
      <div className="flex flex-col gap-4.5 pt-3.5">
        {searching ? (
          <SearchResults
            feed={feed}
            empty={
              <SearchEmpty
                criteria={criteria}
                scope={scope}
                hasFilters={hasFilters}
                onClearFilters={() => {
                  page.changeFilters(NO_FILTERS)
                }}
              />
            }
            desktopColumns={4}
          />
        ) : (
          <SearchInvitation
            onSearch={() => {
              openSearch()
            }}
          />
        )}
      </div>
    </main>
  )
}
