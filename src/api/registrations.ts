import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import { requestFailureOf } from './failure'
import type { components } from './schema'
import { unwrap, unwrapEmpty } from './unwrap'

/** An account nobody approved yet, and when it is deleted if nobody does. */
export type Registration = components['schemas']['RegistrationResponse']

/** The accounts at the door, the one waiting the longest (so the next to be deleted) first. */
export function useRegistrations() {
  return useQuery({
    queryKey: adminKeys.registrations,
    queryFn: ({ signal }) => unwrap(api.GET('/admin/registrations', { signal })),
  })
}

/** Takes the account off the list at once, and reads again whatever counts or journals it. */
function settle(queryClient: QueryClient, id: string): void {
  queryClient.setQueryData<Registration[]>(adminKeys.registrations, (current) =>
    current?.filter((registration) => registration.id !== id),
  )
  void queryClient.invalidateQueries({ queryKey: adminKeys.all })
}

/** Approved by another administrator, or gone: either way it no longer waits. */
export function isAlreadySettled(error: unknown): boolean {
  const failure = requestFailureOf(error)
  return failure.kind === 'not-found' || failure.kind === 'conflict'
}

function useSettlement(send: (id: string) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: (_nothing, id) => {
      settle(queryClient, id)
    },
    onError: (error, id) => {
      if (isAlreadySettled(error)) settle(queryClient, id)
    },
  })
}

/** Lets the account in; the server tells its holder by e-mail, which cannot be taken back. */
export function useApproveRegistration() {
  return useSettlement((id) =>
    unwrapEmpty(api.POST('/admin/registrations/{id}/approval', { params: { path: { id } } })),
  )
}

/** Deletes the waiting account. Nobody is told. */
export function useRejectRegistration() {
  return useSettlement((id) =>
    unwrapEmpty(api.DELETE('/admin/registrations/{id}', { params: { path: { id } } })),
  )
}
