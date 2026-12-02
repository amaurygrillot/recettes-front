import { useLocation, useSearchParams } from 'react-router'
import { sortsAt } from './paths'
import { criteriaFromParams, criteriaToParams, type SearchCriteria } from './searchCriteria'

/**
 * The criteria of the search in the address bar, and the way to change some of them. A change
 * replaces the history entry instead of adding one, so « back » from a refined search returns to
 * where the reader came from (the home page, a recipe), not through every letter they typed. The
 * orders are those of the page: a list's page offers two more than the others.
 */
export function useSearchCriteria() {
  const [params, setParams] = useSearchParams()
  const sorts = sortsAt(useLocation().pathname)

  function update(changes: Partial<SearchCriteria>): void {
    setParams(
      (current) => criteriaToParams({ ...criteriaFromParams(current, sorts), ...changes }, sorts),
      { replace: true },
    )
  }

  return { criteria: criteriaFromParams(params, sorts), sorts, update }
}
