import { useLocation, useParams } from 'react-router'
import { useRecipeVisits, type RecipeVisits } from '../../api/statistics'
import { BackLink } from '../../app/admin/BackLink'
import { changeBy } from '../../app/admin/change'
import { ChartCard } from '../../app/admin/ChartCard'
import { groupDays } from '../../app/admin/dayGroups'
import { ListSkeleton } from '../../app/admin/ListSkeleton'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { usePeriod, type PeriodState } from '../../app/admin/period'
import { PeriodPicker } from '../../app/admin/PeriodPicker'
import { strings as adminStrings } from '../../app/admin/strings'
import { countingNote, isRecipeComparable, neverCounted } from '../../app/admin/visitCounting'
import { paths } from '../../app/paths'
import { ChangeMark } from '../../components/ChangeMark/ChangeMark'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { Mascot } from '../../components/Mascot/Mascot'
import { StatTile } from '../../components/StatTile/StatTile'
import { StatusPill } from '../../components/StatusPill/StatusPill'
import { toParisDay } from '../../lib/calendarDays'
import { formatDay } from '../../lib/formatDays'
import { formatRecipeCount } from '../../lib/formatRecipeCount'
import { formatNumber } from '../../lib/formatNumber'
import { strings } from './strings'

/** `/admin/visites/:id`: how much one recipe is opened (board 95). How many people came, never who. */
export function AdminRecipeVisitsScreen() {
  const { id = '' } = useParams()
  const { search } = useLocation()
  const period = usePeriod()
  const { data, error, refetch } = useRecipeVisits(id, period.period)
  const listPath = `${paths.adminVisits}${search}`

  return (
    <main className="flex min-w-0 flex-col gap-4.5 pt-2 desktop:pt-0">
      <BackLink to={listPath}>{strings.back}</BackLink>
      {error?.failure.kind === 'not-found' ? (
        <>
          <DashedNote>{strings.gone.text}</DashedNote>
          <LinkButton to={listPath} variant="secondary" size="medium" fullWidth>
            {strings.gone.action}
          </LinkButton>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4.5">
            {data && <Heading {...data.recipe} />}
            <PeriodPicker state={period} />
          </div>
          {data && <Visits data={data} words={period.words} />}
          {!data && !error && <ListSkeleton label={strings.loading} />}
          {!data && error && (
            <LoadFailure message={adminStrings.visits.failure} onRetry={() => void refetch()} />
          )}
          {data && (
            <div className="*:w-full desktop:*:w-auto">
              <LinkButton
                to={paths.adminRecipe(data.recipe.id)}
                variant="secondary"
                size="medium"
                icon="book"
              >
                {strings.open}
              </LinkButton>
            </div>
          )}
        </>
      )}
    </main>
  )
}

function Heading({ title, author, createdAt, hiddenAt }: RecipeVisits['recipe']) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-0.5">
      <h1 className="font-title text-title-3 wrap-anywhere">{title}</h1>
      <p className="text-detail text-ink-700">
        {strings.published(
          author.username ?? strings.unknownAuthor,
          formatDay(toParisDay(new Date(createdAt))),
        )}
      </p>
      {hiddenAt && <StatusPill tone="hidden">{adminStrings.visits.hidden}</StatusPill>}
    </div>
  )
}

function Visits({ data, words }: { data: RecipeVisits; words: PeriodState['words'] }) {
  const { period, counting, recipe, visits, rank, recipeCount } = data
  if (neverCounted(counting)) {
    return <DashedNote icon="chart">{adminStrings.visits.never}</DashedNote>
  }
  const note = countingNote(counting, period)
  if (visits.count === 0) {
    return (
      <EmptyState
        bare
        illustration={<Mascot mood="asleep" size="xl" />}
        title={strings.none.title}
        // Nobody came, or nobody counted: only the first is told as such.
        description={note ?? strings.none.description}
      />
    )
  }
  // Neither before the recipe existed nor before anybody counted: a gap is not a 0.
  const born = toParisDay(new Date(recipe.createdAt))
  const countedFrom = counting.since ?? born
  const { unit, bars } = groupDays(period, visits, born > countedFrom ? born : countedFrom)
  const birth = born > period.from ? strings.bornIn(formatDay(born)) : undefined

  return (
    <>
      <dl className="grid grid-cols-2 items-start gap-3 *:last:col-span-2 desktop:grid-cols-3 desktop:*:last:col-span-1">
        <StatTile label={adminStrings.visits.title} value={formatNumber(visits.count)}>
          {isRecipeComparable(recipe, counting, period) ? (
            <ChangeMark change={changeBy(visits.count - visits.previousCount)} />
          ) : undefined}
        </StatTile>
        <StatTile
          label={strings.tiles.rank}
          value={
            <>
              {formatNumber(rank)}
              <span className="text-title-3">{strings.rank(rank)}</span>
            </>
          }
        >
          {strings.outOf(formatRecipeCount(recipeCount))}
        </StatTile>
        <StatTile label={strings.tiles.total} value={formatNumber(recipe.totalVisits)} />
      </dl>
      <ChartCard title={strings.units[unit]} bars={bars} legend={words} note={birth ?? note} />
    </>
  )
}
