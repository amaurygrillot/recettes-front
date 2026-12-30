import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { api } from './client'
import type { components } from './schema'
import { startSession } from './startSession'
import { unwrap, unwrapEmpty } from './unwrap'

type Schemas = components['schemas']

export type TwoFactorStatus = Schemas['TwoFactorStatusResponse']
/** What to put in the phone. The secret is never logged, stored or sent anywhere else. */
export type TwoFactorSetup = Schemas['TwoFactorSetupResponse']
/** What proves that the caller may set a phone up: their password, or a code when a phone already is. */
export type SetupProof = Schemas['StartTwoFactorSetupRequest']

export const twoFactorKeys = {
  all: ['two-factor'] as const,
}

const statusQuery = queryOptions({
  queryKey: twoFactorKeys.all,
  queryFn: ({ signal }) => unwrap(api.GET('/users/two-factor', { signal })),
})

/** Whether the member's account asks for a code, since when, and how many recovery codes are left. */
export function useTwoFactorStatus() {
  return useQuery(statusQuery)
}

/** Reads it again: a code that was just used is no longer in the count. */
export function readTwoFactorStatus(client: QueryClient): Promise<TwoFactorStatus> {
  return client.query({ ...statusQuery, staleTime: 0 })
}

/** Reads the status again after a change, or a refusal (it may have changed elsewhere), without making anything wait. */
function useStatusRefresh(): () => void {
  const client = useQueryClient()
  return () => {
    void client.invalidateQueries({ queryKey: twoFactorKeys.all })
  }
}

/**
 * The token of an administrator whose login waits for this setup, in place of a session's. `undefined`: the
 * member is logged in.
 */
type LimitedToken = string | undefined

function authorization(limitedToken: LimitedToken) {
  return limitedToken === undefined ? {} : { headers: { Authorization: `Bearer ${limitedToken}` } }
}

/** Step 1: the secret to scan or type. Nothing changes for the account before step 3. */
export function useStartTwoFactorSetup(limitedToken?: LimitedToken) {
  const refreshStatus = useStatusRefresh()
  return useMutation({
    mutationFn: (proof: SetupProof) =>
      unwrap(api.POST('/users/two-factor/setup', { body: proof, ...authorization(limitedToken) })),
    onError: refreshStatus,
  })
}

/** Step 2: the phone's first code, against the ten recovery codes, given this once. */
export function useVerifyTwoFactorSetup(limitedToken?: LimitedToken) {
  return useMutation({
    mutationFn: (body: Schemas['VerifyTwoFactorSetupRequest']) =>
      unwrap(
        api.POST('/users/two-factor/setup/verification', {
          body,
          ...authorization(limitedToken),
        }),
      ),
  })
}

/** Step 3: active from now on. The token it answers replaces the session's, or opens it. */
export function useCompleteTwoFactorSetup(limitedToken?: LimitedToken) {
  const refreshStatus = useStatusRefresh()
  return useMutation({
    mutationFn: async (setupToken: string) => {
      const { accessToken } = await unwrap(
        api.POST('/users/two-factor/setup/completion', {
          body: { setupToken },
          ...authorization(limitedToken),
        }),
      )
      startSession(accessToken)
    },
    onSettled: refreshStatus,
  })
}

/** Ten new recovery codes, given this once; the previous ones stop working. */
export function useRenewRecoveryCodes() {
  const refreshStatus = useStatusRefresh()
  return useMutation({
    mutationFn: async (code: string) => {
      const { recoveryCodes } = await unwrap(
        api.POST('/users/two-factor/recovery-codes', { body: { code } }),
      )
      return recoveryCodes
    },
    onSettled: refreshStatus,
  })
}

export function useDisableTwoFactor() {
  const refreshStatus = useStatusRefresh()
  return useMutation({
    mutationFn: (code: string) =>
      unwrapEmpty(api.POST('/users/two-factor/disable', { body: { code } })),
    onSettled: refreshStatus,
  })
}
