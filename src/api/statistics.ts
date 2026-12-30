import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import type { components, paths } from './schema'
import { unwrap } from './unwrap'

type Schemas = components['schemas']
export type Dashboard = Schemas['DashboardResponse']
export type SiteVisits = Schemas['VisitsResponse']
export type VisitedRecipe = Schemas['RecipeVisitsResponse']
export type RecipeVisits = Schemas['RecipeVisitsDetailResponse']
/** Whether the visits are counted (the site may not count any), and since when. */
export type VisitCounting = Schemas['VisitCounting']
export type DailyComparison = Schemas['DailyComparison']
export type ComparedPeriod = Schemas['ComparedPeriod']

/** Two days of Paris, both included (« 2026-12-01 »). */
export interface Period {
  from: string
  to: string
}

/** The members, the recipes and the lists. The visits are apart, so that one failing leaves the other. */
export function useDashboard({ from, to }: Period) {
  return useQuery({
    queryKey: adminKeys.dashboard({ from, to }),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/admin/dashboard', { params: { query: { from, to } }, signal })),
  })
}

export function useSiteVisits({ from, to }: Period) {
  return useQuery({
    queryKey: adminKeys.visits({ from, to }),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/admin/visits', { params: { query: { from, to } }, signal })),
  })
}

export type VisitedRecipeFilters = Omit<
  NonNullable<paths['/admin/visits/recipes']['get']['parameters']['query']>,
  'page'
>

/** Every recipe with its visits, those nobody opened and the hidden ones included, a page at a time. */
export function useVisitedRecipes(filters: VisitedRecipeFilters) {
  return useInfiniteQuery({
    queryKey: adminKeys.visitedRecipes(filters),
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        api.GET('/admin/visits/recipes', {
          params: { query: { ...filters, page: pageParam } },
          signal,
        }),
      ),
    placeholderData: keepPreviousData,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last === false ? (lastPage.number ?? 0) + 1 : undefined,
  })
}

export function useRecipeVisits(id: string, { from, to }: Period) {
  return useQuery({
    queryKey: adminKeys.recipeVisits(id, { from, to }),
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/admin/visits/recipes/{id}', {
          params: { path: { id }, query: { from, to } },
          signal,
        }),
      ),
  })
}
