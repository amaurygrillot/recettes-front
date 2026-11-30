import { QueryClient } from '@tanstack/react-query'
import { isTransient, type ApiRequestError } from './failure'

// Every query and mutation of the app fails with an ApiRequestError (see unwrap.ts), so screens
// read `error.failure` without checking what they were handed.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiRequestError
  }
}

const MAX_QUERY_RETRIES = 2

/** A hiccup is worth another try; a 404 or a 400 will answer the same way next time. */
export function shouldRetryQuery(failureCount: number, error: ApiRequestError): boolean {
  return failureCount < MAX_QUERY_RETRIES && isTransient(error.failure)
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      // Offline, a request is made all the same and fails as « network »: left paused, a page would wait
      // for ever and a change would be sent on its own once the connection came back. What failed is asked
      // again when it does (this mode turns that off unless it is asked for).
      queries: {
        staleTime: 30_000,
        retry: shouldRetryQuery,
        networkMode: 'always',
        refetchOnReconnect: true,
      },
      // A mutation is not repeated behind the user's back: they decide whether to retry.
      mutations: { retry: false, networkMode: 'always' },
    },
  })
}
