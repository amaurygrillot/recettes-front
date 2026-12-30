import { useSiteVisits } from '../../../api/statistics'
import { usePeriod } from '../../../app/admin/period'
import { strings as adminStrings } from '../../../app/admin/strings'
import { neverCounted } from '../../../app/admin/visitCounting'
import { paths } from '../../../app/paths'
import { LinkRow } from '../../../components/LinkRow/LinkRow'
import { formatNumber } from '../../../lib/formatNumber'

/** « 96 visites, 30 derniers jours », and the way to all of it. Nothing where the visits are not counted: a 0 would lie. */
export function RecentVisits({ recipeId, count }: { recipeId: string; count: number }) {
  const { period, words } = usePeriod()
  const { data } = useSiteVisits(period)
  if (data === undefined || neverCounted(data.counting)) return null
  return (
    <LinkRow
      to={paths.adminRecipeVisits(recipeId)}
      icon="chart"
      label={adminStrings.visits.count(formatNumber(count), count === 1)}
      hint={words.current}
    />
  )
}
