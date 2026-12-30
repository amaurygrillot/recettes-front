import { useLocation } from 'react-router'
import { useVisitedRecipes, type VisitedRecipe } from '../../../api/statistics'
import { changeBy } from '../../../app/admin/change'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { strings as adminStrings } from '../../../app/admin/strings'
import { loadMoreStateOf } from '../../../app/loadMoreState'
import { paths } from '../../../app/paths'
import { Button } from '../../../components/Button/Button'
import { ChangeMark } from '../../../components/ChangeMark/ChangeMark'
import {
  DataCell,
  DataRow,
  DataTable,
  RowChevron,
  RowLink,
} from '../../../components/DataTable/DataTable'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { LoadMore } from '../../../components/LoadMore/LoadMore'
import { Mascot } from '../../../components/Mascot/Mascot'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { WIDE_QUERY } from '../../../lib/breakpoints'
import { formatNumber } from '../../../lib/formatNumber'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { loadMoreWords, strings } from '../strings'
import type { VisitFiltersState } from '../visitFilters'

export interface VisitedRecipesProps {
  filters: VisitFiltersState
  /** Whether the period before means something for this recipe: otherwise its number, and what moved, do not. */
  isComparable: (recipe: VisitedRecipe) => boolean
}

export function VisitedRecipes({ filters, isComparable }: VisitedRecipesProps) {
  const wide = useMediaQuery(WIDE_QUERY)
  const query = useVisitedRecipes(filters.filters)

  if (query.data === undefined) {
    if (!query.isError) return <ListSkeleton label={strings.loading} />
    return (
      <LoadFailure message={adminStrings.visits.failure} onRetry={() => void query.refetch()} />
    )
  }
  const { pages } = query.data
  const recipes = pages.flatMap(({ content = [] }) => content)
  if (recipes.length === 0) {
    return (
      <EmptyState
        bare
        illustration={<Mascot mood="lost" size="xl" />}
        title={strings.none.title}
        description={strings.none.description}
      >
        {filters.text !== '' && (
          <Button
            variant="secondary"
            size="medium"
            fullWidth
            onClick={() => {
              filters.search('')
            }}
          >
            {strings.none.seeAll}
          </Button>
        )}
      </EmptyState>
    )
  }

  const total = Math.max(recipes.length, pages.at(-1)?.totalElements ?? 0)
  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-detail text-ink-700">
        {strings.count(total, filters.period.words.current)}
      </p>
      {wide ? (
        <VisitTable recipes={recipes} sort={filters.sort} isComparable={isComparable} />
      ) : (
        <VisitRows recipes={recipes} isComparable={isComparable} />
      )}
      <LoadMore
        shown={recipes.length}
        total={total}
        more={loadMoreStateOf(query, total - recipes.length)}
        lastBatch={pages.length > 1 ? pages.at(-1)?.content?.length : undefined}
        words={loadMoreWords}
      />
    </div>
  )
}

const changeOf = ({ visits, previousVisits }: VisitedRecipe) => changeBy(visits - previousVisits)

/** The page of a recipe keeps the whole address: the period goes on, and coming back finds the same list. */
function useRecipeVisitsPath(): (id: string) => string {
  const { search } = useLocation()
  return (id) => `${paths.adminRecipeVisits(id)}${search}`
}

function VisitRows({
  recipes,
  isComparable,
}: {
  recipes: readonly VisitedRecipe[]
  isComparable: (recipe: VisitedRecipe) => boolean
}) {
  const pathOf = useRecipeVisitsPath()
  return (
    <ul>
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <EntryRow
            to={pathOf(recipe.id)}
            title={recipe.title}
            detail={recipe.author.username}
            trailing={
              <span className="flex shrink-0 flex-col items-end">
                <span className="font-title text-title-3">
                  {formatNumber(recipe.visits)}
                  <span className="sr-only"> {strings.columns.visits}</span>
                </span>
                {isComparable(recipe) && <ChangeMark change={changeOf(recipe)} />}
              </span>
            }
          >
            {recipe.hiddenAt && <StatusPill tone="hidden">{adminStrings.visits.hidden}</StatusPill>}
          </EntryRow>
        </li>
      ))}
    </ul>
  )
}

interface VisitTableProps {
  recipes: readonly VisitedRecipe[]
  sort: VisitFiltersState['sort']
  isComparable: (recipe: VisitedRecipe) => boolean
}

function VisitTable({ recipes, sort, isComparable }: VisitTableProps) {
  const pathOf = useRecipeVisitsPath()
  const { columns } = strings
  return (
    <DataTable
      label={strings.title}
      columns={[
        { label: columns.recipe, sort: sort.column('TITLE') },
        { label: columns.author, sort: sort.column('AUTHOR') },
        { label: columns.visits, sort: sort.column('VISITS') },
        { label: columns.previous, sort: sort.column('PREVIOUS_VISITS') },
        { label: columns.change, sort: sort.column('CHANGE') },
        { label: columns.total, sort: sort.column('TOTAL_VISITS') },
        { label: columns.open, hidden: true },
      ]}
    >
      {recipes.map((recipe) => (
        <DataRow key={recipe.id}>
          <DataCell>
            <RowLink to={pathOf(recipe.id)}>{recipe.title}</RowLink>
            {recipe.hiddenAt && (
              <span className="mt-1 block">
                <StatusPill tone="hidden">{adminStrings.visits.hidden}</StatusPill>
              </span>
            )}
          </DataCell>
          <DataCell>{recipe.author.username}</DataCell>
          <DataCell>
            <strong>{formatNumber(recipe.visits)}</strong>
          </DataCell>
          <DataCell>
            {isComparable(recipe) ? formatNumber(recipe.previousVisits) : strings.unknown}
          </DataCell>
          <DataCell>
            {isComparable(recipe) ? <ChangeMark change={changeOf(recipe)} /> : strings.unknown}
          </DataCell>
          <DataCell>{formatNumber(recipe.totalVisits)}</DataCell>
          <RowChevron />
        </DataRow>
      ))}
    </DataTable>
  )
}
