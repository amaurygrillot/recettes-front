import { useCategoryHierarchy } from '../../api/referenceData'
import { AdminPage } from '../../app/admin/AdminPage'
import { NameSearch } from '../../app/admin/NameSearch'
import { categoryNodesOf } from '../../app/categoryNodes'
import { FilterChip } from '../../components/FilterChip/FilterChip'
import { PillSelect } from '../../components/PillSelect/PillSelect'
import { WIDE_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { ModeratedRecipes } from './components/ModeratedRecipes'
import { MAX_SEARCH_LENGTH, useRecipeFilters, type RecipeFiltersState } from './recipeFilters'
import { strings } from './strings'

/** `/admin/recettes`: every recipe, the hidden ones included (board 99). */
export function AdminRecipesScreen() {
  const wide = useMediaQuery(WIDE_QUERY)
  const filters = useRecipeFilters()
  return (
    <AdminPage title={strings.title}>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <NameSearch
            label={strings.search}
            clearLabel={strings.clear}
            maxLength={MAX_SEARCH_LENGTH}
            value={filters.text}
            onSearch={filters.search}
          />
        </div>
        {wide && (
          <PillSelect
            label={strings.sort}
            value={filters.sort.value}
            options={filters.sort.options}
            onChange={filters.sort.choose}
          />
        )}
      </div>
      <CategoryChips filters={filters} />
      <ModeratedRecipes filters={filters} />
    </AdminPage>
  )
}

/** The main categories; each takes what is filed under it. They only help: without them, the list is still there. */
function CategoryChips({
  filters: { categoryId, chooseCategory },
}: {
  filters: RecipeFiltersState
}) {
  const { data } = useCategoryHierarchy()
  const chips = [{ id: undefined, name: strings.everything }, ...categoryNodesOf(data ?? [])]
  return (
    <div
      role="group"
      aria-label={strings.categories}
      className="-mx-4 -my-1.5 scrollbar-hidden flex gap-2.5 overflow-x-auto px-4 py-1.5 *:shrink-0 tablet:-mx-8 tablet:px-8 desktop:mx-0 desktop:flex-wrap desktop:px-0"
    >
      {chips.map(({ id, name }) => (
        <FilterChip
          key={id ?? ''}
          selected={id === categoryId}
          onClick={() => {
            chooseCategory(id)
          }}
        >
          {name}
        </FilterChip>
      ))}
    </div>
  )
}
