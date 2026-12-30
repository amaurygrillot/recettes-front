import type { Registration } from '../../../api/registrations'

/** The accounts and their two answers, whichever way they are laid out. */
export interface RegistrationListProps {
  registrations: readonly Registration[]
  onApprove: (registrations: readonly Registration[]) => void
  onReject: (registration: Registration) => void
}
