import { useSearchParams } from 'react-router'
import type { MemberFilters } from '../../api/members'
import { useParamChange } from '../../app/admin/useParamChange'
import { strings } from './strings'

export type MemberSortKey = keyof typeof strings.sorts
type Direction = 'ASC' | 'DESC'
/** « USERNAME-ASC »: a column and a way, as one choice of the list. */
export type MemberSort = `${MemberSortKey}-${Direction}`

const DEFAULT_SORT: MemberSort = 'CREATED_AT-DESC'
/** The three the list offers; the headers of the table give the others. */
const OFFERED: readonly MemberSort[] = [DEFAULT_SORT, 'USERNAME-ASC', 'RECIPE_COUNT-DESC']
/** The way a column is first ordered. */
const FIRST_WAY: Record<MemberSortKey, Direction> = {
  CREATED_AT: 'DESC',
  USERNAME: 'ASC',
  RECIPE_COUNT: 'DESC',
  LIST_COUNT: 'DESC',
  LAST_LOGIN: 'DESC',
}
const PAGE_SIZE = 20
/** The limit of the contract. */
export const MAX_NAME_LENGTH = 100

function isSortKey(value: string | undefined): value is MemberSortKey {
  return value !== undefined && Object.hasOwn(strings.sorts, value)
}

function readSort(value: string | null): { key: MemberSortKey; direction: Direction } {
  const [key, direction] = (value ?? '').split('-')
  if (!isSortKey(key)) return { key: 'CREATED_AT', direction: 'DESC' }
  return { key, direction: direction === 'ASC' ? 'ASC' : 'DESC' }
}

/** What the members are narrowed to and how they are ordered, kept in the address. */
export function useMemberFilters() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const name = params.get('nom') ?? ''
  const { key, direction } = readSort(params.get('tri'))
  const sort: MemberSort = `${key}-${direction}`

  const choose = (next: MemberSort) => {
    change({ tri: next === DEFAULT_SORT ? undefined : next })
  }
  const filters: MemberFilters = {
    ...(name !== '' && { name }),
    sortBy: key,
    direction,
    size: PAGE_SIZE,
  }

  return {
    filters,
    name,
    adminsOnly: params.get('admins') === 'oui',
    sort,
    sortChoices: (OFFERED.includes(sort) ? OFFERED : [...OFFERED, sort]).map((value) => {
      const choice = readSort(value)
      return { value, label: strings.sorts[choice.key][choice.direction] }
    }),
    search: (next: string) => {
      change({ nom: next.trim() === '' ? undefined : next.trim() })
    },
    showAdmins: (only: boolean) => {
      change({ admins: only ? 'oui' : undefined })
    },
    choose,
    /** For a header of the table: its way now, and the other one on a press. */
    column: (column: MemberSortKey) => {
      const current = column === key ? direction : undefined
      const other: Direction = current === 'ASC' ? 'DESC' : 'ASC'
      return {
        direction: current,
        onSort: () => {
          choose(`${column}-${current === undefined ? FIRST_WAY[column] : other}`)
        },
      }
    },
  }
}

export type MemberFiltersState = ReturnType<typeof useMemberFilters>
