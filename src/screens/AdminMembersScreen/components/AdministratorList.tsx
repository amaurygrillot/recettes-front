import { useLocation } from 'react-router'
import { useAdministrators, type Administrator } from '../../../api/members'
import { AdminCodePill } from '../../../app/admin/AdminCodePill'
import type { ListReturn } from '../../../app/admin/BackLink'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { paths } from '../../../app/paths'
import { useMember } from '../../../app/useMember'
import { Avatar } from '../../../components/Avatar/Avatar'
import {
  DataCell,
  DataRow,
  DataTable,
  RowChevron,
  RowLink,
} from '../../../components/DataTable/DataTable'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { Icon } from '../../../components/Icon/Icon'
import { LinkButton } from '../../../components/LinkButton/LinkButton'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { WIDE_QUERY } from '../../../lib/breakpoints'
import { formatShortDate } from '../../../lib/formatShortDate'
import { normalizeText } from '../../../lib/normalizeText'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { strings } from '../strings'
import { ListSkeleton } from '../../../app/admin/ListSkeleton'
import { Nobody } from './Nobody'

/** The administrators: a filter of « Membres », not another page. The server gives them all at once. */
export function AdministratorList({ name }: { name: string }) {
  const wide = useMediaQuery(WIDE_QUERY)
  const query = useAdministrators()

  if (query.data === undefined) {
    if (!query.isError) return <ListSkeleton label={strings.loading} />
    return <LoadFailure message={strings.failure} onRetry={() => void query.refetch()} />
  }

  const wanted = normalizeText(name)
  const administrators = query.data.filter(({ username }) =>
    normalizeText(username).includes(wanted),
  )
  if (administrators.length === 0) {
    return (
      <Nobody>
        <LinkButton to={paths.adminMembers} variant="secondary" size="medium" fullWidth>
          {strings.everybody}
        </LinkButton>
      </Nobody>
    )
  }
  const List = wide ? AdministratorTable : AdministratorRows
  return <List administrators={administrators} />
}

interface ListProps {
  administrators: readonly Administrator[]
}

/** « c’est toi », « depuis le 20 nov. 2026 », or nothing when it was not recorded. */
function detailOf({ id, grantedAt }: Administrator, readerId: string | undefined) {
  if (id === readerId) return strings.you
  const day = grantedAt === null ? undefined : formatShortDate(grantedAt)
  return day === undefined ? undefined : strings.since(day)
}

function AdministratorRows({ administrators }: ListProps) {
  const back: ListReturn = { search: useLocation().search }
  const readerId = useMember()?.userId
  return (
    <ul>
      {administrators.map((administrator) => (
        <li key={administrator.id}>
          <EntryRow
            to={paths.adminMember(administrator.id)}
            state={back}
            leading={<Avatar name={administrator.username} size={48} decorative />}
            title={administrator.username}
            detail={detailOf(administrator, readerId)}
          >
            {administrator.protectedAccount ? (
              <StatusPill tone="locked">{strings.protected}</StatusPill>
            ) : (
              <AdminCodePill active={administrator.twoFactorActive} />
            )}
          </EntryRow>
        </li>
      ))}
    </ul>
  )
}

function AdministratorTable({ administrators }: ListProps) {
  const back: ListReturn = { search: useLocation().search }
  const readerId = useMember()?.userId
  const { columns } = strings
  return (
    <DataTable
      label={strings.title}
      columns={[
        { label: columns.avatar, hidden: true },
        { label: columns.admin },
        { label: columns.code },
        { label: columns.named },
        { label: columns.by },
        { label: columns.open, hidden: true },
      ]}
    >
      {administrators.map((administrator) => {
        const { id, username, twoFactorActive, grantedAt, grantedById, grantedByUsername } =
          administrator
        const by = grantedByUsername ?? strings.unknown
        return (
          <DataRow key={id}>
            <DataCell>
              <Avatar name={username} size={44} decorative />
            </DataCell>
            <DataCell>
              <RowLink to={paths.adminMember(id)} state={back}>
                {username}
              </RowLink>
            </DataCell>
            <DataCell>
              <AdminCodePill active={twoFactorActive} />
            </DataCell>
            <DataCell>{grantedAt === null ? strings.unknown : formatShortDate(grantedAt)}</DataCell>
            <DataCell>
              {readerId !== undefined && grantedById === readerId ? strings.byYou : by}
            </DataCell>
            {administrator.protectedAccount ? (
              <DataCell>
                <Icon name="lock" size={24} strokeWidth={2.4} />
                <span className="sr-only">{strings.protected}</span>
              </DataCell>
            ) : (
              <RowChevron />
            )}
          </DataRow>
        )
      })}
    </DataTable>
  )
}
