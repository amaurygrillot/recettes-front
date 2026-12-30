import { useEffect, useState } from 'react'
import type { Registration } from '../../api/registrations'
import { AdminPage } from '../../app/admin/AdminPage'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { useApproval } from '../../app/admin/useApproval'
import { useDesk, useWaitingRegistrations } from '../../app/admin/waitingRegistrations'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { WIDE_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { RegistrationCards } from './components/RegistrationCards'
import { RegistrationTable } from './components/RegistrationTable'
import { RejectionSheet } from './components/RejectionSheet'
import { strings } from './strings'

/** `/admin/comptes`: who signed up and waits for a yes or a no (board 96). */
export function AdminRegistrationsScreen() {
  const { desk, say } = useDesk()

  // What it told belongs to this visit of the page.
  useEffect(
    () => () => {
      say(undefined)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page is left
    [],
  )

  return (
    <AdminPage title={strings.title}>
      <div role="status" className="empty:hidden">
        {desk.note !== undefined && <DashedNote>{desk.note}</DashedNote>}
      </div>
      <Registrations />
    </AdminPage>
  )
}

function Registrations() {
  const wide = useMediaQuery(WIDE_QUERY)
  const { query, waiting } = useWaitingRegistrations()
  const approve = useApproval()
  const [rejected, setRejected] = useState<Registration>()

  if (waiting === undefined) {
    if (query.isError) {
      return <LoadFailure message={strings.failure} onRetry={() => void query.refetch()} />
    }
    return (
      <LoadingRegion label={strings.loading}>
        <div className="flex flex-col gap-3.5">
          <Skeleton className="h-57 rounded-l" />
          <Skeleton className="h-57 rounded-l" />
        </div>
      </LoadingRegion>
    )
  }

  const List = wide ? RegistrationTable : RegistrationCards
  return (
    <>
      {waiting.length === 0 ? (
        <div className="py-10">
          <EmptyState
            bare
            illustration={<Mascot mood="happy" size="xl" />}
            title={strings.empty.title}
            description={strings.empty.description}
          />
        </div>
      ) : (
        <List registrations={waiting} onApprove={approve} onReject={setRejected} />
      )}
      <RejectionSheet
        registration={rejected}
        onClose={() => {
          setRejected(undefined)
        }}
      />
    </>
  )
}
