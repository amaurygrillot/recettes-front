import { useLocation } from 'react-router'
import { useAdminRecipes } from '../../../api/adminRecipes'
import { useHiddenPictures } from '../../../api/media'
import type { ListReturn } from '../../../app/admin/BackLink'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { loadMoreStateOf } from '../../../app/loadMoreState'
import { paths } from '../../../app/paths'
import { hiddenCoversOf, isUnavailable, recipeCardsOf } from '../../../app/recipeCards'
import { Button } from '../../../components/Button/Button'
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
import type { RecipeCardModel } from '../../../components/RecipeCard/RecipeCard'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { Thumbnail } from '../../../components/Thumbnail/Thumbnail'
import { WIDE_QUERY } from '../../../lib/breakpoints'
import { formatShortDate } from '../../../lib/formatShortDate'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import type { RecipeFiltersState } from '../recipeFilters'
import { loadMoreWords, strings } from '../strings'

export function ModeratedRecipes({ filters }: { filters: RecipeFiltersState }) {
  const wide = useMediaQuery(WIDE_QUERY)
  const query = useAdminRecipes(filters.filters)
  const pages = query.data?.pages ?? []
  const pictures = useHiddenPictures(hiddenCoversOf(pages))

  if (query.data === undefined) {
    if (!query.isError) return <ListSkeleton label={strings.loading} />
    return <LoadFailure message={strings.failure} onRetry={() => void query.refetch()} />
  }

  const recipes = recipeCardsOf(pages, pictures.urlOf).flatMap((entry) =>
    isUnavailable(entry) ? [] : [entry],
  )
  if (recipes.length === 0) {
    return (
      <EmptyState
        bare
        illustration={<Mascot mood="lost" size="xl" />}
        title={strings.none.title}
        description={strings.none.description}
      >
        <Button variant="secondary" size="medium" fullWidth onClick={filters.clear}>
          {strings.none.seeAll}
        </Button>
      </EmptyState>
    )
  }

  const total = Math.max(recipes.length, pages.at(-1)?.totalElements ?? 0)
  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-detail text-ink-700">
        {strings.count(total, filters.sort.isDefault)}
      </p>
      {wide ? (
        <RecipeTable recipes={recipes} filters={filters} />
      ) : (
        <RecipeRows recipes={recipes} />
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

function dayOf({ createdAt }: RecipeCardModel): string | undefined {
  return createdAt === undefined ? undefined : formatShortDate(createdAt)
}

function RecipeRows({ recipes }: { recipes: readonly RecipeCardModel[] }) {
  const back: ListReturn = { search: useLocation().search }
  return (
    <ul>
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <EntryRow
            to={paths.adminRecipe(recipe.id)}
            state={back}
            leading={<Thumbnail url={recipe.coverUrls[0]} />}
            title={recipe.title}
            detail={[recipe.author, dayOf(recipe)].filter(Boolean).join(' · ')}
          >
            {recipe.hidden && <StatusPill tone="hidden">{strings.hidden}</StatusPill>}
          </EntryRow>
        </li>
      ))}
    </ul>
  )
}

interface RecipeTableProps {
  recipes: readonly RecipeCardModel[]
  filters: RecipeFiltersState
}

function RecipeTable({ recipes, filters: { sort } }: RecipeTableProps) {
  const back: ListReturn = { search: useLocation().search }
  const { columns } = strings
  return (
    <DataTable
      label={strings.title}
      columns={[
        { label: columns.photo, hidden: true },
        { label: columns.recipe, sort: sort.column('TITLE') },
        { label: columns.author, sort: sort.column('AUTHOR') },
        { label: columns.category },
        { label: columns.published, sort: sort.column('CREATED_AT') },
        { label: columns.state },
        { label: columns.open, hidden: true },
      ]}
    >
      {recipes.map((recipe) => (
        <DataRow key={recipe.id}>
          <DataCell>
            <Thumbnail url={recipe.coverUrls[0]} />
          </DataCell>
          <DataCell>
            <RowLink to={paths.adminRecipe(recipe.id)} state={back}>
              {recipe.title}
            </RowLink>
          </DataCell>
          <DataCell>{recipe.author}</DataCell>
          <DataCell>{recipe.categories.join(', ')}</DataCell>
          <DataCell>{dayOf(recipe)}</DataCell>
          <DataCell>
            <StatusPill tone={recipe.hidden ? 'hidden' : 'visible'}>
              {recipe.hidden ? strings.hidden : strings.visible}
            </StatusPill>
          </DataCell>
          <RowChevron />
        </DataRow>
      ))}
    </DataTable>
  )
}
