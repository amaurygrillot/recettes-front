import type { Registration } from '../../../api/registrations'
import { Avatar } from '../../../components/Avatar/Avatar'
import { Button } from '../../../components/Button/Button'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { strings } from '../strings'
import { fullNameOf, waitingTimeOf } from '../waitingTime'
import type { RegistrationListProps } from './registrationList'

/** One card per person, two buttons. */
export function RegistrationCards({ registrations, onApprove, onReject }: RegistrationListProps) {
  return (
    <ul className="flex flex-col gap-3.5">
      {registrations.map((registration) => (
        <li key={registration.id}>
          <RegistrationCard
            registration={registration}
            onApprove={() => {
              onApprove([registration])
            }}
            onReject={() => {
              onReject(registration)
            }}
          />
        </li>
      ))}
    </ul>
  )
}

interface RegistrationCardProps {
  registration: Registration
  onApprove: () => void
  onReject: () => void
}

function RegistrationCard({ registration, onApprove, onReject }: RegistrationCardProps) {
  const { username, email } = registration
  const fullName = fullNameOf(registration)
  const { daysAgo, daysLeft, urgent } = waitingTimeOf(registration)

  return (
    <article
      aria-label={username}
      className="flex flex-col gap-3 rounded-l border-2 border-ink-900 bg-paper-50 p-4"
    >
      <div className="flex items-center gap-3">
        <Avatar name={username} size={56} decorative />
        <div className="flex min-w-0 flex-col text-detail text-ink-700">
          <h2 className="text-body font-bold wrap-anywhere text-ink-900">{username}</h2>
          <span className="wrap-anywhere">{email}</span>
          {fullName !== '' && <span className="wrap-anywhere">{fullName}</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-detail text-ink-700">
          {strings.signedUpLine(strings.signedUp(daysAgo))}
        </span>
        <StatusPill tone={urgent ? 'urgent' : 'waiting'}>{strings.purgedLine(daysLeft)}</StatusPill>
      </div>
      <Button
        size="medium"
        fullWidth
        aria-label={strings.approveName(username)}
        onClick={onApprove}
      >
        {strings.approve}
      </Button>
      <Button
        variant="secondary"
        size="medium"
        fullWidth
        aria-label={strings.rejectName(username)}
        onClick={onReject}
      >
        {strings.reject}
      </Button>
    </article>
  )
}
