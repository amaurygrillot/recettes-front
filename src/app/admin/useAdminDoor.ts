import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { adminKeys } from '../../api/adminKeys'
import { ApiRequestError, type ForbiddenReason } from '../../api/failure'
import { logger } from '../../lib/logger'

/**
 * What stands between an administrator and the pages: nothing (`open`), a new code (`closed`), a second factor to
 * set up first (`setup-required`), or the server, for which they are no administrator (`refused`).
 */
export type AdminDoor = 'open' | 'closed' | 'setup-required' | 'refused'

function reasonOf(error: unknown): ForbiddenReason | 'none' | undefined {
  if (!(error instanceof ApiRequestError) || error.failure.kind !== 'forbidden') return undefined
  return error.failure.reason ?? 'none'
}

function isAdminQuery({ queryKey }: { queryKey: readonly unknown[] }): boolean {
  return queryKey[0] === adminKeys.all[0]
}

/** What a refused read says of the whole administration. */
function doorAfterRead(error: unknown): AdminDoor | undefined {
  switch (reasonOf(error)) {
    case 'admin-session-closed':
      return 'closed'
    case 'two-factor-setup-required':
      return 'setup-required'
    case 'none':
      return 'refused'
    default:
      return undefined
  }
}

/**
 * Tells of every refusal that closes the administration, whichever page asked: no page has to know. An action only
 * says that it is closed; its other refusals (a code, a second factor for this very action) are about itself.
 */
function watchDoor(queryClient: QueryClient, shut: (door: AdminDoor) => void): () => void {
  const stopReads = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'error') return
    if (!isAdminQuery(event.query)) return
    const door = doorAfterRead(event.action.error)
    if (door !== undefined) shut(door)
  })
  const stopActions = queryClient.getMutationCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'error') return
    if (reasonOf(event.action.error) === 'admin-session-closed') shut('closed')
  })
  return () => {
    stopReads()
    stopActions()
  }
}

/** The state of the administration as the server last told it, and how to say that a code opened it again. */
export function useAdminDoor(): { door: AdminDoor; reopened: () => void } {
  const queryClient = useQueryClient()
  const [door, setDoor] = useState<AdminDoor>('open')

  useEffect(
    () =>
      watchDoor(queryClient, (next) => {
        logger.info('The administration is not open', { door: next })
        setDoor(next)
      }),
    [queryClient],
  )

  return {
    door,
    reopened: () => {
      setDoor('open')
    },
  }
}
