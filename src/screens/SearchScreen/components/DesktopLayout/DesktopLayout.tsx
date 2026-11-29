import { paths } from '../../../../app/paths'
import { useSearchOverlay } from '../../../../app/useSearchOverlay'
import { strings as appStrings } from '../../../../app/strings'
import { CarnetSegments } from '../../../../components/CarnetSegments/CarnetSegments'
import { CreateLink } from '../../../../components/CreateLink/CreateLink'
import { FiltersColumn } from '../../../../app/recipeSearch/FiltersColumn/FiltersColumn'
import { NO_FILTERS } from '../../../../app/recipeSearch/filterChoices'
import { ResultsBar } from '../../../../app/recipeSearch/ResultsBar/ResultsBar'
import { SearchResults } from '../../../../app/recipeSearch/SearchResults/SearchResults'
import { strings as searchStrings } from '../../../../app/recipeSearch/strings'
import { ActiveFilters } from '../../../../components/ActiveFilters/ActiveFilters'
import { strings } from '../../strings'
import type { PageScope, SearchPage } from '../../useSearchPage'
import { SearchEmpty } from '../SearchEmpty/SearchEmpty'
import { SearchInvitation } from '../SearchInvitation/SearchInvitation'

export interface DesktopLayoutProps {
  page: SearchPage
  scope: PageScope
  /** A member allowed to write recipes: « Mes recettes » offers « Nouvelle recette » in its header. */
  mayCreate: boolean
}

/**
 * The results page from 1024 px: the filters in a column of 270 px, which refine the results as they are
 * chosen, the results in three columns beside it. The title text is searched from the bar, whose field opens
 * the search over the page. With nothing left to search for the results give way to an invitation to search.
 */
export function DesktopLayout({ page, scope, mayCreate }: DesktopLayoutProps) {
  const { criteria, feed, options, activeFilters, hasFilters, showAuthor, searching } = page
  const openSearch = useSearchOverlay()
  const mine = scope.kind === 'mine'

  return (
    <main className="grid grid-cols-12 items-start gap-6 pt-8 pb-12">
      <div className="col-span-3">
        <FiltersColumn
          criteria={criteria}
          options={options}
          showAuthor={showAuthor}
          onChange={page.changeFilters}
        />
      </div>
      <div className="col-span-9 flex flex-col gap-4.5">
        <div className="flex items-end gap-6">
          <h1 className="font-title text-page-title-lg text-ink-900">
            {mine ? strings.titles.mine : strings.titles.search}
          </h1>
          {mine && (
            <CarnetSegments
              current="recipes"
              recipesPath={paths.myRecipes}
              listsPath={paths.myLists}
            />
          )}
          {mine && mayCreate && (
            <div className="ml-auto">
              <CreateLink to={paths.newRecipe} label={appStrings.navigation.newRecipe} expanded />
            </div>
          )}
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
        {searching ? (
          <>
            <ResultsBar
              feed={feed}
              sort={criteria.sort}
              sorts={page.sorts}
              onSortChange={page.changeSort}
              sortAsList
              countOf={searchStrings.results.count}
            />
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
              desktopColumns={3}
            />
          </>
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
