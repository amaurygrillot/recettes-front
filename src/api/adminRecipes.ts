import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import { listKeys } from './listKeys'
import { recipeKeys } from './recipes'
import { rereadAdministration } from './rereadAdministration'
import type { paths } from './schema'
import { unwrap, unwrapEmpty } from './unwrap'

export type AdminRecipeFilters = Omit<
  NonNullable<paths['/admin/recipes']['get']['parameters']['query']>,
  'page'
>

/** Every recipe, the hidden ones included, a page at a time. */
export function useAdminRecipes(filters: AdminRecipeFilters) {
  return useInfiniteQuery({
    queryKey: adminKeys.recipes(filters),
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        api.GET('/admin/recipes', { params: { query: { ...filters, page: pageParam } }, signal }),
      ),
    placeholderData: keepPreviousData,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last === false ? (lastPage.number ?? 0) + 1 : undefined,
  })
}

/** A recipe, hidden or not, with what only an administrator is told: in how many lists it is, how often it is read. */
export function useAdminRecipe(id: string) {
  return useQuery({
    queryKey: adminKeys.recipe(id),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/admin/recipes/{id}', { params: { path: { id } }, signal })),
  })
}

/** Hides a recipe from everybody but its author and the administrators, or shows it again. */
export function useRecipeHiding() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, hidden }: { id: string; hidden: boolean }) => {
      const recipe = { params: { path: { id } } }
      return unwrapEmpty(
        hidden
          ? api.PUT('/admin/recipes/{id}/hiding', recipe)
          : api.DELETE('/admin/recipes/{id}/hiding', recipe),
      )
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recipeKeys.all })
      void queryClient.invalidateQueries({ queryKey: listKeys.all })
      rereadAdministration(queryClient)
    },
  })
}
