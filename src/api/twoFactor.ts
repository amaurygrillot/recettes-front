import type { QueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { components } from './schema'
import { unwrap } from './unwrap'

export type TwoFactorStatus = components['schemas']['TwoFactorStatusResponse']

export const twoFactorKeys = {
  all: ['two-factor'] as const,
}

/** Reads the member's second factor again: a code that was just used is no longer in the count. */
export function readTwoFactorStatus(client: QueryClient): Promise<TwoFactorStatus> {
  return client.query({
    queryKey: twoFactorKeys.all,
    queryFn: ({ signal }) => unwrap(api.GET('/users/two-factor', { signal })),
    staleTime: 0,
  })
}
