import { useDashboard, useSiteVisits, type Dashboard, type SiteVisits } from '../../api/statistics'
import { AdminPage } from '../../app/admin/AdminPage'
import { ChartCard } from '../../app/admin/ChartCard'
import { groupDays } from '../../app/admin/dayGroups'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { usePeriod, type PeriodState } from '../../app/admin/period'
import { PeriodPicker } from '../../app/admin/PeriodPicker'
import { strings as adminStrings } from '../../app/admin/strings'
import { countingNote, neverCounted } from '../../app/admin/visitCounting'
import { useWaitingRegistrations } from '../../app/admin/waitingRegistrations'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { DESKTOP_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { MostVisited } from './components/MostVisited'
import { NewestMembers } from './components/NewestMembers'
import { Tiles } from './components/Tiles'
import { WaitingRow } from './components/WaitingRow'
import { strings } from './strings'

/** `/admin`: the site at a glance, over a period (board 94). */
export function AdminDashboardScreen() {
  const period = usePeriod()
  const waiting = useWaitingRegistrations().waiting?.length ?? 0
  return (
    <AdminPage title={strings.title} actions={<PeriodPicker state={period} />}>
      {waiting > 0 && <WaitingRow count={waiting} />}
      <Figures period={period} />
    </AdminPage>
  )
}

/** Nobody came, nothing was made. The visits have to be known: one failing is not a quiet period. */
function isQuiet({ members, recipes, lists, createdRecipes }: Dashboard, visits: SiteVisits) {
  const happened = [members.added, recipes.added, lists.added, createdRecipes.count]
  return visits.visits.count === 0 && happened.every((count) => count === 0)
}

function Figures({ period }: { period: PeriodState }) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const dashboard = useDashboard(period.period)
  const visits = useSiteVisits(period.period)

  if (dashboard.isPending || visits.isPending) return <FiguresSkeleton />
  if (dashboard.data && visits.data && isQuiet(dashboard.data, visits.data)) {
    const { counting, period: asked } = visits.data
    const note = neverCounted(counting) ? adminStrings.visits.never : countingNote(counting, asked)
    return (
      <>
        <EmptyState bare illustration={<Mascot mood="asleep" size="xl" />} {...strings.nothing} />
        {note && <DashedNote icon="chart">{note}</DashedNote>}
      </>
    )
  }
  const uncounted = visits.data !== undefined && neverCounted(visits.data.counting)
  return (
    <>
      {dashboard.data === undefined && (
        <LoadFailure message={strings.failure} onRetry={() => void dashboard.refetch()} />
      )}
      {visits.data === undefined && (
        <LoadFailure message={adminStrings.visits.failure} onRetry={() => void visits.refetch()} />
      )}
      {uncounted && <DashedNote icon="chart">{adminStrings.visits.never}</DashedNote>}
      <Tiles dashboard={dashboard.data} visits={uncounted ? undefined : visits.data} />
      <div className="grid gap-4.5 *:min-w-0 wide:grid-cols-2 wide:items-start">
        {visits.data && !uncounted && (
          <ChartCard
            title={adminStrings.visits.title}
            legend={period.words}
            bars={
              groupDays(visits.data.period, visits.data.visits, visits.data.counting.since).bars
            }
            note={countingNote(visits.data.counting, visits.data.period)}
          />
        )}
        {dashboard.data && (
          <ChartCard
            title={strings.createdRecipes}
            legend={period.words}
            bars={groupDays(dashboard.data.period, dashboard.data.createdRecipes).bars}
          />
        )}
        {!uncounted && <MostVisited period={period.period} />}
        {desktop && <NewestMembers />}
      </div>
    </>
  )
}

function FiguresSkeleton() {
  return (
    <LoadingRegion label={strings.loading}>
      <div className="grid grid-cols-2 gap-4.5 desktop:grid-cols-4">
        {[1, 2, 3, 4].map((tile) => (
          <Skeleton key={tile} className="h-30 rounded-l" />
        ))}
        <Skeleton className="col-span-2 h-80 rounded-frame" />
        <Skeleton className="col-span-2 h-80 rounded-frame" />
      </div>
    </LoadingRegion>
  )
}
