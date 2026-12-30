import { useMembers } from '../../../api/members'
import { AdminCard } from '../../../app/admin/AdminCard'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { paths } from '../../../app/paths'
import { Avatar } from '../../../components/Avatar/Avatar'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { formatShortDate } from '../../../lib/formatShortDate'
import { strings } from '../strings'

const SHOWN = 4
const { newest: words } = strings

/** Who came last, whatever the period: on a desktop only, where there is room beside the recipes. */
export function NewestMembers() {
  const { data, isError, refetch } = useMembers({
    sortBy: 'CREATED_AT',
    direction: 'DESC',
    size: SHOWN,
  })
  return (
    <AdminCard title={words.title}>
      {data === undefined && !isError && <ListSkeleton label={words.loading} />}
      {data === undefined && isError && (
        <LoadFailure message={words.failure} onRetry={() => void refetch()} />
      )}
      {data !== undefined && (
        <ul>
          {(data.pages[0]?.content ?? []).map(({ id, username, createdAt }) => (
            <li key={id}>
              <EntryRow
                to={paths.adminMember(id)}
                leading={<Avatar name={username} size={48} decorative />}
                title={username}
                detail={words.joined(formatShortDate(createdAt) ?? '')}
              />
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  )
}
