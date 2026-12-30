import type { InfiniteQueryObserverResult } from '@tanstack/react-query'
import type { LoadMoreState } from '../components/LoadMore/LoadMore'
import { nextPageFailureText } from './failureMessage'

/** What `LoadMore` shows for a list read page by page, of which `incoming` lines are still to come. */
export function loadMoreStateOf(
  query: InfiniteQueryObserverResult,
  incoming: number,
): LoadMoreState {
  const load = () => void query.fetchNextPage()
  if (query.isFetchingNextPage) return { status: 'loading', incoming }
  if (query.isFetchNextPageError) {
    return { status: 'failed', message: nextPageFailureText(query.error.failure), retry: load }
  }
  return query.hasNextPage ? { status: 'available', load } : { status: 'exhausted' }
}
