import { useSearchParams } from 'react-router'
import { useMembers } from '../../api/members'
import { AdminPage } from '../../app/admin/AdminPage'
import { BackLink } from '../../app/admin/BackLink'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { NAMING } from '../../app/admin/naming'
import { NameSearch } from '../../app/admin/NameSearch'
import { useParamChange } from '../../app/admin/useParamChange'
import { loadMoreStateOf } from '../../app/loadMoreState'
import { paths } from '../../app/paths'
import { Avatar } from '../../components/Avatar/Avatar'
import { EntryRow } from '../../components/EntryRow/EntryRow'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { LoadMore } from '../../components/LoadMore/LoadMore'
import { formatRecipeCount } from '../../lib/formatRecipeCount'
import { ListSkeleton } from '../../app/admin/ListSkeleton'
import { Nobody } from './components/Nobody'
import { MAX_NAME_LENGTH } from './memberFilters'
import { loadMoreWords, strings } from './strings'

const PAGE_SIZE = 20

/** `/admin/membres/nommer`: who to give the rights to (board 98). The question itself is asked on their page. */
export function NameAdminScreen() {
  const [params] = useSearchParams()
  const change = useParamChange()
  const name = params.get('nom') ?? ''

  return (
    <div className="flex flex-col gap-1 pt-2 desktop:pt-0">
      <BackLink to={paths.adminMembers}>{strings.title}</BackLink>
      <AdminPage title={strings.name}>
        <NameSearch
          label={strings.search}
          clearLabel={strings.clear}
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onSearch={(text) => {
            change({ nom: text.trim() === '' ? undefined : text.trim() })
          }}
        />
        <Candidates name={name} />
      </AdminPage>
    </div>
  )
}

function Candidates({ name }: { name: string }) {
  const query = useMembers({
    ...(name !== '' && { name }),
    sortBy: 'USERNAME',
    direction: 'ASC',
    size: PAGE_SIZE,
  })

  if (query.data === undefined) {
    if (!query.isError) return <ListSkeleton label={strings.loading} />
    return <LoadFailure message={strings.failure} onRetry={() => void query.refetch()} />
  }

  const { pages } = query.data
  const loaded = pages.flatMap((page) => page.content ?? [])
  // A disabled account cannot be named: it is not offered.
  const candidates = loaded.filter(({ suspended }) => !suspended)
  if (candidates.length === 0 && !query.hasNextPage) {
    return (
      <Nobody description={strings.nobody.pending}>
        <LinkButton to={paths.adminRegistrations} variant="secondary" size="medium" fullWidth>
          {strings.nobody.seePending}
        </LinkButton>
      </Nobody>
    )
  }

  const total = Math.max(loaded.length, pages.at(-1)?.totalElements ?? 0)
  return (
    <>
      <ul>
        {candidates.map(({ id, username, admin, recipeCount }) => (
          <li key={id}>
            {admin ? (
              <div className="flex min-h-18 items-center gap-3 border-t border-paper-300 py-2.5 text-ink-700">
                <Avatar name={username} size={48} decorative />
                <span className="flex min-w-0 flex-col">
                  <span className="text-body font-bold wrap-anywhere">{username}</span>
                  <span className="text-detail">{strings.alreadyAdmin}</span>
                </span>
              </div>
            ) : (
              <EntryRow
                to={paths.adminMember(id)}
                state={NAMING}
                leading={<Avatar name={username} size={48} decorative />}
                title={username}
                detail={formatRecipeCount(recipeCount)}
              />
            )}
          </li>
        ))}
      </ul>
      <LoadMore
        shown={loaded.length}
        total={total}
        more={loadMoreStateOf(query, total - loaded.length)}
        lastBatch={pages.length > 1 ? pages.at(-1)?.content?.length : undefined}
        words={loadMoreWords}
      />
    </>
  )
}
