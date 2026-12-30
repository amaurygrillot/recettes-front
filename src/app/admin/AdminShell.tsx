import { useState } from 'react'
import { Outlet } from 'react-router'
import { useSession } from '../../api/session'
import { SideMenu } from '../../components/SideMenu/SideMenu'
import { TabBar } from '../../components/TabBar/TabBar'
import { TopBar } from '../../components/TopBar/TopBar'
import { DESKTOP_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { BottomSlotContext } from '../bottomSlot'
import { navigationLinks } from '../navigation'
import { SearchEntryField } from '../SearchEntryField'
import { strings as siteStrings } from '../strings'
import { AdminMark } from './AdminMark'
import { BACK_TO_SITE, desktopMenu, phoneTabs } from './adminNavigation'
import { strings } from './strings'
import { useWaitingRegistrations } from './waitingRegistrations'

/**
 * The frame of the administration: its own tabs on a phone; on a desktop the bar of the site, marked « Admin », and
 * the pages in a column. The console of the server has no link here: an administrator has no access to it.
 */
export function AdminShell() {
  const session = useSession()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const waiting = useWaitingRegistrations().waiting?.length ?? 0

  const [bottomSlot, setBottomSlot] = useState<HTMLElement | null>(null)

  return (
    <BottomSlotContext value={bottomSlot}>
      <div className="flex min-h-dvh flex-col">
        <TopBar
          label={siteStrings.navigation.desktopLabel}
          homeLabel={siteStrings.navigation.homeLink}
          items={navigationLinks(session)}
          search={desktop ? <SearchEntryField /> : null}
          mark={
            <span className="hidden wide:inline">
              <AdminMark />
            </span>
          }
        />
        <div className="flex-1">
          <div className="page-margins pb-6 desktop:grid desktop:grid-cols-[13.5rem_minmax(0,1fr)] desktop:items-start desktop:gap-10 desktop:pt-8">
            {desktop && (
              <div className="sticky top-6">
                <SideMenu
                  label={strings.navigation.desktop}
                  items={desktopMenu(waiting)}
                  exit={BACK_TO_SITE}
                />
              </div>
            )}
            <Outlet />
          </div>
        </div>
        <TabBar
          label={strings.navigation.phone}
          items={phoneTabs(waiting)}
          slotRef={setBottomSlot}
        />
      </div>
    </BottomSlotContext>
  )
}
