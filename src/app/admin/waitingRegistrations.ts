import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ADMIN_DESK_KEY } from '../../api/adminKeys'
import { useRegistrations } from '../../api/registrations'

/** What the server does not know yet: the accounts whose approval can still be taken back, and what to tell. */
export interface Desk {
  /** Approved here, not sent yet: they are off the list, and come back if it is taken back or refused. */
  held: readonly string[]
  /** « mamie.jo a déjà été validé, par un autre admin. » */
  note: string | undefined
}

const EMPTY_DESK: Desk = { held: [], note: undefined }

/**
 * Kept with the queries rather than in a page: the ten seconds go on while the administrator is elsewhere on the
 * site, and it is all forgotten with the session (`privateData.ts`).
 */
export function useDesk() {
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: ADMIN_DESK_KEY,
    queryFn: () => EMPTY_DESK,
    initialData: EMPTY_DESK,
    staleTime: Infinity,
    gcTime: Infinity,
  })
  const change = (next: (desk: Desk) => Desk) => {
    queryClient.setQueryData<Desk>(ADMIN_DESK_KEY, (desk = EMPTY_DESK) => next(desk))
  }

  return {
    desk: data,
    hold: (ids: readonly string[]) => {
      change(({ held }) => ({ held: [...held, ...ids], note: undefined }))
    },
    release: (ids: readonly string[]) => {
      change((desk) => ({ ...desk, held: desk.held.filter((id) => !ids.includes(id)) }))
    },
    say: (note: string | undefined) => {
      change((desk) => ({ ...desk, note }))
    },
  }
}

/** The accounts still to be answered: the server's list without those just approved here. */
export function useWaitingRegistrations() {
  const query = useRegistrations()
  const { desk } = useDesk()
  return { query, waiting: query.data?.filter(({ id }) => !desk.held.includes(id)) }
}
