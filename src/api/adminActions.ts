import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import type { components, paths } from './schema'
import { unwrap } from './unwrap'

export type AdminAction = components['schemas']['AdminActionResponse']
export type AdminActionType = AdminAction['type']

export type AdminActionFilters = Omit<
  NonNullable<paths['/admin/actions']['get']['parameters']['query']>,
  'page'
>

/** The journal, newest first, a page at a time. It cannot be changed, so nothing here writes. */
export function useAdminActions(filters: AdminActionFilters) {
  return useInfiniteQuery({
    queryKey: adminKeys.actions(filters),
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        api.GET('/admin/actions', { params: { query: { ...filters, page: pageParam } }, signal }),
      ),
    placeholderData: keepPreviousData,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last === false ? (lastPage.number ?? 0) + 1 : undefined,
  })
}

/** Who administers the site, for the journal's filter and the page of the administrators. */
export function useAdministrators() {
  return useQuery({
    queryKey: adminKeys.admins,
    queryFn: ({ signal }) => unwrap(api.GET('/admin/admins', { signal })),
  })
}
