import { useSearchParams } from 'react-router'
import type { AdminRecipeFilters } from '../../api/adminRecipes'
import { useParamChange } from '../../app/admin/useParamChange'
import { useSortParam } from '../../app/admin/useSortParam'
import { strings } from './strings'

const PAGE_SIZE = 20
/** The limit of the contract. */
export const MAX_SEARCH_LENGTH = 200

/** What the recipes are narrowed to and how they are ordered, kept in the address. */
export function useRecipeFilters() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const sort = useSortParam(strings.sorts, ['CREATED_AT', 'TITLE', 'AUTHOR'])
  const text = params.get('recherche') ?? ''
  const categoryId = params.get('categorie') ?? undefined
  const filters: AdminRecipeFilters = {
    ...(text !== '' && { titleOrAuthor: text }),
    ...(categoryId !== undefined && { categoryId }),
    sortBy: sort.sortBy,
    direction: sort.direction,
    size: PAGE_SIZE,
  }

  return {
    filters,
    text,
    categoryId,
    sort,
    search: (next: string) => {
      change({ recherche: next.trim() === '' ? undefined : next.trim() })
    },
    chooseCategory: (id: string | undefined) => {
      change({ categorie: id })
    },
    clear: () => {
      change({ recherche: undefined, categorie: undefined })
    },
  }
}

export type RecipeFiltersState = ReturnType<typeof useRecipeFilters>
