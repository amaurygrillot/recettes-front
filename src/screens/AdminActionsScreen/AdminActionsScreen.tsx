import { useAdminActions } from '../../api/adminActions'
import { useAdministrators } from '../../api/members'
import { AdminPage } from '../../app/admin/AdminPage'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { loadMoreStateOf } from '../../app/loadMoreState'
import { useMember } from '../../app/useMember'
import { Button } from '../../components/Button/Button'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Icon } from '../../components/Icon/Icon'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { LoadMore } from '../../components/LoadMore/LoadMore'
import { PillSelect } from '../../components/PillSelect/PillSelect'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { WIDE_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { useActionFilters, type JournalPeriod } from './actionFilters'
import { JournalDays } from './components/JournalDays'
import { JournalTable } from './components/JournalTable'
import { toJournalLine } from './journalLines'
import { loadMoreWords, strings } from './strings'

const PERIODS: readonly { value: JournalPeriod; label: string }[] = [
  { value: 'week', label: strings.periods.week },
  { value: 'month', label: strings.periods.month },
  { value: 'quarter', label: strings.periods.quarter },
  { value: 'year', label: strings.periods.year },
]

/** `/admin/actions`: who did what on the site, and whether it worked (board 92). Nothing here can be erased. */
export function AdminActionsScreen() {
  const filters = useActionFilters()
  const administrators = useAdministrators().data ?? []
  const actors = [
    { value: '', label: strings.filters.everybody },
    ...administrators.map(({ id, username }) => ({ value: id, label: username })),
  ]
  // Not an administrator any more, or their names are not read yet: the list is narrowed all the same.
  if (!actors.some(({ value }) => value === filters.actorId)) {
    actors.push({ value: filters.actorId, label: strings.filters.somebody })
  }

  return (
    <AdminPage title={strings.title}>
      <div className="flex flex-wrap gap-2.5">
        <PillSelect
          label={strings.filters.actor}
          value={filters.actorId}
          options={actors}
          onChange={filters.chooseActor}
        />
        <PillSelect
          label={strings.filters.period}
          value={filters.period}
          options={PERIODS}
          onChange={filters.choosePeriod}
        />
      </div>
      <JournalContent {...filters} />
    </AdminPage>
  )
}

function JournalContent({ filters, narrowed, clear }: ReturnType<typeof useActionFilters>) {
  const wide = useMediaQuery(WIDE_QUERY)
  const readerId = useMember()?.userId
  const journal = useAdminActions(filters)

  if (journal.data === undefined) {
    if (journal.isError) {
      return <LoadFailure message={strings.failure} onRetry={() => void journal.refetch()} />
    }
    return (
      <LoadingRegion label={strings.loading}>
        <div className="flex flex-col gap-3.5">
          {[1, 2, 3, 4].map((line) => (
            <Skeleton key={line} className="h-24 rounded-l" />
          ))}
        </div>
      </LoadingRegion>
    )
  }

  const { pages } = journal.data
  const lines = pages
    .flatMap((page) => page.content ?? [])
    .map((action) => toJournalLine(action, readerId))
  if (lines.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          bare
          size="compact"
          illustration={<Icon name="check-circle" size={44} strokeWidth={2.2} />}
          title={strings.empty.title}
          description={strings.empty.description}
        >
          {narrowed && (
            <Button variant="secondary" size="medium" fullWidth onClick={clear}>
              {strings.empty.clear}
            </Button>
          )}
        </EmptyState>
      </div>
    )
  }

  const total = Math.max(lines.length, pages.at(-1)?.totalElements ?? 0)
  const Lines = wide ? JournalTable : JournalDays
  return (
    <>
      <Lines lines={lines} />
      <LoadMore
        shown={lines.length}
        total={total}
        more={loadMoreStateOf(journal, total - lines.length)}
        lastBatch={pages.length > 1 ? pages.at(-1)?.content?.length : undefined}
        words={loadMoreWords}
      />
    </>
  )
}
