import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'

/**
 * Something changed that the administration shows: all of it is read again. What was deleted (`goneId`) is not yet: its
 * page is about to be left, and would only hear that it is gone. It does if somebody comes back to it.
 */
export function rereadAdministration(queryClient: QueryClient, goneId?: string): void {
  const isGone = (queryKey: QueryKey) => goneId !== undefined && queryKey.includes(goneId)
  void queryClient.invalidateQueries({
    queryKey: adminKeys.all,
    predicate: ({ queryKey }) => !isGone(queryKey),
  })
  void queryClient.invalidateQueries({
    queryKey: adminKeys.all,
    predicate: ({ queryKey }) => isGone(queryKey),
    refetchType: 'none',
  })
}
