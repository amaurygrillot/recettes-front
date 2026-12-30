import type { Dashboard, SiteVisits } from '../../../api/statistics'
import { changeBy, changeInPercent } from '../../../app/admin/change'
import { strings as adminStrings } from '../../../app/admin/strings'
import { isComparable } from '../../../app/admin/visitCounting'
import { ChangeMark } from '../../../components/ChangeMark/ChangeMark'
import { StatTile } from '../../../components/StatTile/StatTile'
import { formatNumber } from '../../../lib/formatNumber'
import { strings } from '../strings'

export interface TilesProps {
  /** Absent when it did not load: the other numbers are still there. */
  dashboard: Dashboard | undefined
  /** Absent when they did not load, or are not counted. */
  visits: SiteVisits | undefined
}

export function Tiles({ dashboard, visits }: TilesProps) {
  if (dashboard === undefined && visits === undefined) return null
  return (
    <dl className="grid grid-cols-2 items-start gap-3 desktop:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {dashboard && <GrowthTile label={strings.tiles.members} {...dashboard.members} />}
      {dashboard && <GrowthTile label={strings.tiles.recipes} {...dashboard.recipes} />}
      {visits && <VisitsTile visits={visits} />}
      {dashboard && <GrowthTile label={strings.tiles.lists} {...dashboard.lists} />}
    </dl>
  )
}

function GrowthTile({ label, total, added }: { label: string; total: number; added: number }) {
  return (
    <StatTile label={label} value={formatNumber(total)}>
      <ChangeMark change={changeBy(added)} />
    </StatTile>
  )
}

function VisitsTile({ visits: { visits, counting, period } }: { visits: SiteVisits }) {
  return (
    <StatTile label={adminStrings.visits.title} value={formatNumber(visits.count)}>
      {isComparable(counting, period) ? (
        <ChangeMark change={changeInPercent(visits.count, visits.previousCount)} />
      ) : undefined}
    </StatTile>
  )
}
