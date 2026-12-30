import { useState } from 'react'
import { useSession } from '../../api/session'
import { NotFoundScreen } from '../../screens/NotFoundScreen/NotFoundScreen'
import { AppShell } from '../AppShell'
import { isAdministrator } from '../navigation'
import { AdminReopening } from './AdminReopening'
import { AdminSetupRequired } from './AdminSetupRequired'
import { AdminShell } from './AdminShell'
import { useAdminDoor } from './useAdminDoor'

/**
 * The door of `/admin`. For a visitor or a member it is an address the app does not know, down to the last comma
 * (board 90): no login is offered, which would admit that something is there. The server protects the data; this
 * only avoids showing a page that could hold none.
 */
export function AdminFrame() {
  const session = useSession()
  const allowed = isAdministrator(session)
  // A session that expires on a page leaves it under its dialog, as anywhere else on the site.
  const [entered, setEntered] = useState(allowed)
  if (session.status !== 'expired' && entered !== allowed) setEntered(allowed)

  return entered ? <OpenOrNot /> : <UnknownAddress />
}

function UnknownAddress() {
  return (
    <AppShell>
      <NotFoundScreen />
    </AppShell>
  )
}

function OpenOrNot() {
  const { door, reopened } = useAdminDoor()
  switch (door) {
    case 'open':
      return <AdminShell />
    case 'closed':
      return <AdminReopening onOpen={reopened} />
    case 'setup-required':
      return <AdminSetupRequired />
    case 'refused':
      return <UnknownAddress />
  }
}
