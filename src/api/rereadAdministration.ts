import type { QueryClient } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'

/**
 * Something changed that the administration shows: all of it is read again. What was deleted (`goneId`) is not: its
 * page is about to be left, and would only hear that it is gone.
 */
export function rereadAdministration(queryClient: QueryClient, goneId?: string): void {
  void queryClient.invalidateQueries({
    queryKey: adminKeys.all,
    predicate: ({ queryKey }) => goneId === undefined || !queryKey.includes(goneId),
  })
}
