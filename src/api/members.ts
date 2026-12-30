import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import { codeHeader } from './codeHeader'
import { requestFailureOf } from './failure'
import { listKeys } from './listKeys'
import { recipeKeys } from './recipes'
import { rereadAdministration } from './rereadAdministration'
import type { components, paths } from './schema'
import { unwrap, unwrapEmpty } from './unwrap'

type Schemas = components['schemas']

/** An approved account, as an administrator sees it. Its lists are private: only how many there are. */
export type Member = Schemas['MemberResponse']
export type MemberSummary = Schemas['MemberSummaryResponse']
export type Administrator = Schemas['AdminResponse']

export type MemberFilters = Omit<
  NonNullable<paths['/admin/members']['get']['parameters']['query']>,
  'page'
>

/** The approved accounts, a page at a time. */
export function useMembers(filters: MemberFilters) {
  return useInfiniteQuery({
    queryKey: adminKeys.members(filters),
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        api.GET('/admin/members', { params: { query: { ...filters, page: pageParam } }, signal }),
      ),
    placeholderData: keepPreviousData,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last === false ? (lastPage.number ?? 0) + 1 : undefined,
  })
}

export function useAccount(id: string) {
  return useQuery({
    queryKey: adminKeys.member(id),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/admin/members/{id}', { params: { path: { id } }, signal })),
  })
}

/** Who administers the site, by username: the page of the administrators, and the journal's filter. */
export function useAdministrators() {
  return useQuery({
    queryKey: adminKeys.admins,
    queryFn: ({ signal }) => unwrap(api.GET('/admin/admins', { signal })),
  })
}

export type MemberAction =
  'name' | 'remove-rights' | 'reset-code' | 'logout' | 'suspend' | 'reinstate' | 'delete'

export interface MemberActionRequest {
  id: string
  action: MemberAction
  /** A code of the administrator's application. The server asks for it when it is needed and missing. */
  code?: string | undefined
}

function send({ id, action, code }: MemberActionRequest): Promise<void> {
  const account = { params: { path: { id } } }
  const params = { ...account.params, ...codeHeader(code) }
  switch (action) {
    case 'name':
      return unwrapEmpty(api.PUT('/admin/members/{id}/admin-role', { params }))
    case 'remove-rights':
      return unwrapEmpty(api.DELETE('/admin/members/{id}/admin-role', { params }))
    case 'reset-code':
      return unwrapEmpty(api.POST('/admin/members/{id}/two-factor-reset', { params }))
    case 'logout':
      return unwrapEmpty(api.POST('/admin/members/{id}/logout-everywhere', account))
    case 'suspend':
      return unwrapEmpty(api.PUT('/admin/members/{id}/suspension', { params }))
    case 'reinstate':
      return unwrapEmpty(api.DELETE('/admin/members/{id}/suspension', account))
    case 'delete':
      return unwrapEmpty(api.DELETE('/admin/members/{id}', { params }))
  }
}

/** What an administrator does to an account, one door for all of it: the same reading again follows. */
export function useMemberAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: (_nothing, { id, action }) => {
      const gone = action === 'delete' ? id : undefined
      rereadAdministration(queryClient, gone)
      if (gone === undefined) return
      // Their recipes went with them, out of everybody's lists too.
      void queryClient.invalidateQueries({ queryKey: recipeKeys.all })
      void queryClient.invalidateQueries({ queryKey: listKeys.all })
    },
    onError: (error) => {
      const { kind } = requestFailureOf(error)
      // Somebody else was first: the account is not what the page shows any more.
      if (kind === 'conflict' || kind === 'not-found') rereadAdministration(queryClient)
    },
  })
}
