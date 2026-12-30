import { AdminPage } from '../../app/admin/AdminPage'
import { paths } from '../../app/paths'
import { useLogout } from '../../app/useLogout'
import { Button } from '../../components/Button/Button'
import { LinkRow } from '../../components/LinkRow/LinkRow'
import { LogoutDialog } from '../../components/LogoutDialog/LogoutDialog'
import { strings } from './strings'

/** `/admin/plus`: the pages that have no tab on a phone, and the ways out (board 94). */
export function AdminMoreScreen() {
  const logout = useLogout()
  return (
    <AdminPage title={strings.title}>
      <nav aria-label={strings.title} className="flex flex-col gap-3.5">
        <LinkRow to={paths.adminCategories} icon="grid" label={strings.vocabulary} />
        <LinkRow to={paths.adminActions} icon="list-bullet" label={strings.actions} />
        <LinkRow to={paths.adminVisits} icon="chart" label={strings.visits} />
        <LinkRow to={paths.twoFactor} icon="lock" {...strings.twoFactor} />
        <LinkRow to={paths.home} icon="home" label={strings.backToSite} />
      </nav>
      <Button variant="secondary" icon="log-out" fullWidth onClick={logout.ask}>
        {strings.logout}
      </Button>
      <LogoutDialog open={logout.asking} onStay={logout.stay} onConfirm={logout.confirm} />
    </AdminPage>
  )
}
