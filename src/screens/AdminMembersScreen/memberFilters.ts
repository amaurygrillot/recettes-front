import { useSearchParams } from 'react-router'
import type { MemberFilters } from '../../api/members'
import { useParamChange } from '../../app/admin/useParamChange'
import { useSortParam } from '../../app/admin/useSortParam'
import { strings } from './strings'

const PAGE_SIZE = 20
/** The limit of the contract. */
export const MAX_NAME_LENGTH = 100

/** What the members are narrowed to and how they are ordered, kept in the address. */
export function useMemberFilters() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const sort = useSortParam(strings.sorts, ['CREATED_AT', 'USERNAME', 'RECIPE_COUNT'])
  const name = params.get('nom') ?? ''
  const filters: MemberFilters = {
    ...(name !== '' && { name }),
    sortBy: sort.sortBy,
    direction: sort.direction,
    size: PAGE_SIZE,
  }

  return {
    filters,
    name,
    sort,
    adminsOnly: params.get('admins') === 'oui',
    search: (next: string) => {
      change({ nom: next.trim() === '' ? undefined : next.trim() })
    },
    showAdmins: (only: boolean) => {
      change({ admins: only ? 'oui' : undefined })
    },
  }
}

export type MemberFiltersState = ReturnType<typeof useMemberFilters>
