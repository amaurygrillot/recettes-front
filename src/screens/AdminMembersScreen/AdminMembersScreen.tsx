import { useAdministrators } from '../../api/members'
import { AdminPage } from '../../app/admin/AdminPage'
import { NameSearch } from '../../app/admin/NameSearch'
import { paths } from '../../app/paths'
import { FilterChip } from '../../components/FilterChip/FilterChip'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { PillSelect } from '../../components/PillSelect/PillSelect'
import { WIDE_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { AdministratorList } from './components/AdministratorList'
import { MemberList } from './components/MemberList'
import { MAX_NAME_LENGTH, useMemberFilters } from './memberFilters'
import { strings } from './strings'

/** `/admin/membres`: everybody, or the administrators only (boards 97 and 98). */
export function AdminMembersScreen() {
  const wide = useMediaQuery(WIDE_QUERY)
  const filters = useMemberFilters()
  const { adminsOnly } = filters
  const adminCount = useAdministrators().data?.length
  const adminsLabel =
    adminsOnly && adminCount !== undefined ? strings.adminsCount(adminCount) : strings.admins

  const naming = (
    <LinkButton
      to={paths.adminNaming}
      icon="plus"
      size={wide ? 'medium' : 'large'}
      fullWidth={!wide}
    >
      {strings.name}
    </LinkButton>
  )

  return (
    <AdminPage title={strings.title} actions={wide && adminsOnly ? naming : undefined}>
      <div className="flex flex-col gap-3 wide:flex-row wide:items-center">
        <div className="wide:flex-1">
          <NameSearch
            label={strings.search}
            clearLabel={strings.clear}
            maxLength={MAX_NAME_LENGTH}
            value={filters.name}
            onSearch={filters.search}
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          {adminsOnly ? (
            <FilterChip
              selected={false}
              onClick={() => {
                filters.showAdmins(false)
              }}
            >
              {strings.everybody}
            </FilterChip>
          ) : (
            <PillSelect
              label={strings.sort}
              value={filters.sort.value}
              options={filters.sort.options}
              onChange={filters.sort.choose}
            />
          )}
          <FilterChip
            selected={adminsOnly}
            onClick={() => {
              filters.showAdmins(!adminsOnly)
            }}
          >
            {adminsLabel}
          </FilterChip>
        </div>
      </div>
      {adminsOnly ? <AdministratorList name={filters.name} /> : <MemberList filters={filters} />}
      {!wide && adminsOnly && naming}
    </AdminPage>
  )
}
