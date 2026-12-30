import { useLocation } from 'react-router'
import { useMembers, type MemberSummary } from '../../../api/members'
import type { ListReturn } from '../../../app/admin/BackLink'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { lastLoginOf } from '../../../app/admin/memberFacts'
import { loadMoreStateOf } from '../../../app/loadMoreState'
import { paths } from '../../../app/paths'
import { Avatar } from '../../../components/Avatar/Avatar'
import { Button } from '../../../components/Button/Button'
import { CardPill } from '../../../components/CardPill/CardPill'
import {
  DataCell,
  DataRow,
  DataTable,
  RowChevron,
  RowLink,
} from '../../../components/DataTable/DataTable'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { LoadMore } from '../../../components/LoadMore/LoadMore'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { WIDE_QUERY } from '../../../lib/breakpoints'
import { formatShortDate } from '../../../lib/formatShortDate'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import type { MemberFiltersState } from '../memberFilters'
import { loadMoreWords, strings } from '../strings'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { Nobody } from './Nobody'

const month = new Intl.DateTimeFormat('fr', { month: 'short', year: 'numeric' })

export function MemberList({ filters }: { filters: MemberFiltersState }) {
  const wide = useMediaQuery(WIDE_QUERY)
  const query = useMembers(filters.filters)

  if (query.data === undefined) {
    if (!query.isError) return <ListSkeleton label={strings.loading} />
    return <LoadFailure message={strings.failure} onRetry={() => void query.refetch()} />
  }

  const { pages } = query.data
  const members = pages.flatMap((page) => page.content ?? [])
  const total = Math.max(members.length, pages.at(-1)?.totalElements ?? 0)
  if (members.length === 0) {
    return (
      <Nobody>
        <Button
          variant="secondary"
          size="medium"
          fullWidth
          onClick={() => {
            filters.search('')
          }}
        >
          {strings.clear}
        </Button>
      </Nobody>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-detail text-ink-700">
        {strings.count(total)}
      </p>
      {wide ? (
        <MemberTable members={members} filters={filters} />
      ) : (
        <MemberRows members={members} />
      )}
      <LoadMore
        shown={members.length}
        total={total}
        more={loadMoreStateOf(query, total - members.length)}
        lastBatch={pages.length > 1 ? pages.at(-1)?.content?.length : undefined}
        words={loadMoreWords}
      />
    </div>
  )
}

function MemberRows({ members }: { members: readonly MemberSummary[] }) {
  const back: ListReturn = { search: useLocation().search }
  return (
    <ul>
      {members.map((member) => (
        <li key={member.id}>
          <EntryRow
            to={paths.adminMember(member.id)}
            state={back}
            leading={<Avatar name={member.username} size={48} decorative />}
            title={member.username}
            detail={strings.summary(member.recipeCount, month.format(new Date(member.createdAt)))}
          >
            <MemberPills member={member} />
          </EntryRow>
        </li>
      ))}
    </ul>
  )
}

function MemberPills({ member: { admin, suspended } }: { member: MemberSummary }) {
  return (
    <>
      {admin && <CardPill tone="category">{strings.admin}</CardPill>}
      {suspended && <StatusPill tone="blocked">{strings.suspended}</StatusPill>}
    </>
  )
}

function MemberTable({
  members,
  filters: { sort },
}: {
  members: readonly MemberSummary[]
  filters: MemberFiltersState
}) {
  const back: ListReturn = { search: useLocation().search }
  const { columns } = strings
  return (
    <DataTable
      label={strings.title}
      columns={[
        { label: columns.avatar, hidden: true },
        { label: columns.member, sort: sort.column('USERNAME') },
        { label: columns.recipes, sort: sort.column('RECIPE_COUNT') },
        { label: columns.lists, sort: sort.column('LIST_COUNT') },
        { label: columns.signedUp, sort: sort.column('CREATED_AT') },
        { label: columns.lastLogin, sort: sort.column('LAST_LOGIN') },
        { label: columns.open, hidden: true },
      ]}
    >
      {members.map((member) => (
        <DataRow key={member.id}>
          <DataCell>
            <Avatar name={member.username} size={44} decorative />
          </DataCell>
          <DataCell>
            <span className="flex flex-wrap items-center gap-2">
              <RowLink to={paths.adminMember(member.id)} state={back}>
                {member.username}
              </RowLink>
              <MemberPills member={member} />
            </span>
          </DataCell>
          <DataCell>{member.recipeCount}</DataCell>
          <DataCell>{member.listCount}</DataCell>
          <DataCell>{formatShortDate(member.createdAt)}</DataCell>
          <DataCell>{lastLoginOf(member) ?? strings.unknown}</DataCell>
          <RowChevron />
        </DataRow>
      ))}
    </DataTable>
  )
}
