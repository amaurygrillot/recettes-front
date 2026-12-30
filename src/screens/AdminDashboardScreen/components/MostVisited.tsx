import { useVisitedRecipes, type Period } from '../../../api/statistics'
import { AdminCard } from '../../../app/admin/AdminCard'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { usePeriodSearch } from '../../../app/admin/period'
import { strings as adminStrings } from '../../../app/admin/strings'
import { paths } from '../../../app/paths'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { LinkButton } from '../../../components/LinkButton/LinkButton'
import { formatNumber } from '../../../lib/formatNumber'
import { strings } from '../strings'

const SHOWN = 5
const { mostVisited: words } = strings

/** The five recipes most opened over the period, and the way to all of them. */
export function MostVisited({ period }: { period: Period }) {
  const search = usePeriodSearch()
  const { data, isError, refetch } = useVisitedRecipes({ ...period, size: SHOWN })

  if (data === undefined) {
    return (
      <AdminCard title={words.title}>
        {isError ? (
          <LoadFailure message={adminStrings.visits.failure} onRetry={() => void refetch()} />
        ) : (
          <ListSkeleton label={words.loading} />
        )}
      </AdminCard>
    )
  }
  const recipes = (data.pages[0]?.content ?? []).filter(({ visits }) => visits > 0)
  return (
    <AdminCard title={words.title}>
      {recipes.length === 0 ? (
        <p className="text-body">{words.none}</p>
      ) : (
        <ol>
          {recipes.map(({ id, title, author, visits }, index) => (
            <li key={id}>
              <EntryRow
                to={`${paths.adminRecipeVisits(id)}${search}`}
                leading={<span className="w-7 font-title text-title-3">{index + 1}</span>}
                title={title}
                detail={author.username}
                trailing={
                  <span className="text-detail whitespace-nowrap">
                    {adminStrings.visits.count(formatNumber(visits), visits === 1)}
                  </span>
                }
              />
            </li>
          ))}
        </ol>
      )}
      <LinkButton to={`${paths.adminVisits}${search}`} variant="quiet" size="medium" fullWidth>
        {words.all}
      </LinkButton>
    </AdminCard>
  )
}
