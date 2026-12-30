import {
  isAlreadySettled,
  useApproveRegistration,
  type Registration,
} from '../../api/registrations'
import { requestFailureOf } from '../../api/failure'
import { getSession } from '../../api/session'
import { logger } from '../../lib/logger'
import { failureMessage } from '../failureMessage'
import { useToasts } from '../useToasts'
import { strings } from './strings'
import { useDesk } from './waitingRegistrations'

/** How long « Annuler » stays: the welcome e-mail leaves with the approval and cannot be taken back. */
export const TAKE_BACK_MS = 10_000

const words = strings.approval

/** Who is logged in, if anybody still is. */
function currentMemberId(): string | undefined {
  const session = getSession()
  return session.status === 'member' ? session.userId : undefined
}

/** What became of an account somebody else answered first. */
export function settledNote(username: string, error: unknown): string {
  return requestFailureOf(error).kind === 'not-found'
    ? words.gone(username)
    : words.alreadyApproved(username)
}

/**
 * Approving asks nothing: the account leaves the list, and « Annuler » can be touched for ten seconds before
 * anything is sent. The notification is the clock, so that what it offers is always true: held under the pointer,
 * it holds the approval too. A tab closed, a sign-out or a lost session before the end: nothing was sent, and the
 * account still waits.
 */
export function useApproval(): (registrations: readonly Registration[]) => void {
  const approval = useApproveRegistration()
  const { hold, release, say } = useDesk()
  const toasts = useToasts()

  async function send(registration: Registration): Promise<void> {
    const { id, username } = registration
    const askedBy = currentMemberId()
    try {
      await approval.mutateAsync(id)
      logger.info('A registration was approved')
    } catch (error) {
      const failure = requestFailureOf(error)
      logger.warn('A registration was not approved', { kind: failure.kind })
      // Its name is not for whoever uses the device now.
      if (currentMemberId() !== askedBy) return
      if (isAlreadySettled(error)) say(settledNote(username, error))
      // The session dialog tells the rest.
      else if (failure.kind !== 'unauthorized') {
        toasts.failure({
          message: words.failed(username),
          detail: failureMessage(failure),
          retry: () => {
            hold([id])
            void send(registration)
          },
        })
      }
    } finally {
      release([id])
    }
  }

  return (registrations) => {
    const [first] = registrations
    if (first === undefined) return
    const ids = registrations.map(({ id }) => id)
    logger.info('Approving registrations, unless it is taken back', { count: ids.length })
    hold(ids)
    toasts.success(
      registrations.length === 1 ? words.done(first.username) : words.doneMany(ids.length),
      {
        brief: true,
        action: {
          label: words.undo,
          run: () => {
            logger.info('An approval was taken back before it was sent')
            release(ids)
          },
        },
        afterwards: {
          lastsMs: TAKE_BACK_MS,
          run: () => {
            registrations.forEach((registration) => void send(registration))
          },
        },
      },
    )
  }
}
