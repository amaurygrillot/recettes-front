import { Link } from 'react-router'
import { classNames } from '../../lib/classNames'
import { CountBadge } from '../CountBadge/CountBadge'
import { Icon } from '../Icon/Icon'
import { SECTION_INDEX_ENTRY_BASE, SECTION_INDEX_ENTRY } from '../SectionIndex/sectionIndexStyles'
import type { NavigationLink } from '../TabBar/TabBar'
import { useNavigationActive } from '../TabBar/useNavigationActive'

export interface SideMenuProps {
  /** Names the landmark. */
  label: string
  items: readonly NavigationLink[]
  /** After the dashed rule: the way out. */
  exit: NavigationLink
}

function MenuLink({ item }: { item: NavigationLink }) {
  const active = useNavigationActive(item)
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? classNames(
              SECTION_INDEX_ENTRY_BASE,
              'border-ink-900 bg-butter-300 font-bold text-ink-900',
            )
          : SECTION_INDEX_ENTRY
      }
    >
      <Icon name={item.icon} size={24} strokeWidth={2.4} />
      <span className="flex-1">
        {item.label}
        {item.waiting && <span className="sr-only">, {item.waiting.label}</span>}
      </span>
      {item.waiting && <CountBadge count={item.waiting.count} />}
    </Link>
  )
}

/** The pages of a part of the site, in a column at the left of a desktop: the tabs of a phone, all in sight. */
export function SideMenu({ label, items, exit }: SideMenuProps) {
  return (
    <nav aria-label={label} className="flex flex-col gap-1.5">
      {items.map((item) => (
        <MenuLink key={item.to} item={item} />
      ))}
      <hr className="mx-1 my-2 border-t-2 border-dashed border-ink-500" />
      <MenuLink item={exit} />
    </nav>
  )
}
