import { useSearchParams } from 'react-router'
import type { VisitedRecipeFilters } from '../../api/statistics'
import { usePeriod } from '../../app/admin/period'
import { useParamChange } from '../../app/admin/useParamChange'
import { useSortParam } from '../../app/admin/useSortParam'
import { strings } from './strings'

const PAGE_SIZE = 20
/** The limit of the contract. */
export const MAX_SEARCH_LENGTH = 200

/** The period, the words looked for and the order, kept in the address. */
export function useVisitFilters() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const period = usePeriod()
  const sort = useSortParam(strings.sorts, ['VISITS', 'CHANGE'], ['VISITS', 'CHANGE'])
  const text = params.get('recherche') ?? ''
  const search = (next: string) => {
    change({ recherche: next.trim() === '' ? undefined : next.trim() })
  }
  const filters: VisitedRecipeFilters = {
    ...period.period,
    ...(text !== '' && { titleOrAuthor: text }),
    sortBy: sort.sortBy,
    direction: sort.direction,
    size: PAGE_SIZE,
  }
  return { filters, period, sort, text, search }
}

export type VisitFiltersState = ReturnType<typeof useVisitFilters>
