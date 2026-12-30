import type { NavigationLink } from '../../components/TabBar/TabBar'
import { paths } from '../paths'
import { strings } from './strings'

const { navigation } = strings

const VOCABULARY: NavigationLink = {
  to: paths.adminCategories,
  label: navigation.vocabulary,
  icon: 'grid',
}
const ACTIONS: NavigationLink = {
  to: paths.adminActions,
  label: navigation.actions,
  icon: 'list-bullet',
}

/** What « Plus » leads to on a phone keeps its tab lit; a desktop has it all in its column. */
const BEHIND_MORE = [VOCABULARY, ACTIONS]
const MORE: NavigationLink = {
  to: paths.adminMore,
  label: navigation.more,
  icon: 'more',
  alsoActiveOn: BEHIND_MORE.map(({ to }) => to),
}

export const BACK_TO_SITE: NavigationLink = {
  to: paths.home,
  label: navigation.backToSite,
  icon: 'home',
  end: true,
}

/** The pages everybody needs at hand; `waiting` is how many accounts are at the door. */
function mainPages(waiting: number): NavigationLink[] {
  return [
    {
      to: paths.admin,
      label: navigation.dashboard,
      icon: 'chart',
      end: true,
      alsoActiveOn: [paths.adminVisits],
    },
    {
      to: paths.adminRegistrations,
      label: navigation.registrations,
      icon: 'clock',
      waiting: waiting > 0 ? { count: waiting, label: navigation.waiting(waiting) } : undefined,
    },
    { to: paths.adminMembers, label: navigation.members, icon: 'users' },
    { to: paths.adminRecipes, label: navigation.recipes, icon: 'book' },
  ]
}

export function phoneTabs(waiting: number): NavigationLink[] {
  return [...mainPages(waiting), MORE]
}

export function desktopMenu(waiting: number): NavigationLink[] {
  return [...mainPages(waiting), ...BEHIND_MORE]
}
