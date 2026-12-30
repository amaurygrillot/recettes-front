import { Link } from 'react-router'
import { paths } from '../../../app/paths'
import { CountBadge } from '../../../components/CountBadge/CountBadge'
import { Icon } from '../../../components/Icon/Icon'
import { strings } from '../strings'

/** « 3 comptes attendent ta validation »: the one thing of the page to do something about. */
export function WaitingRow({ count }: { count: number }) {
  return (
    <Link
      to={paths.adminRegistrations}
      className="flex min-h-16 items-center gap-3 rounded-l border-2 border-ink-900 bg-butter-100 px-3.5 py-2.5 text-body font-bold text-ink-900 hover:bg-butter-200 focus-visible:outline-offset-3"
    >
      <Icon name="clock" size={24} strokeWidth={2.4} />
      <span className="min-w-0 flex-1">{strings.waiting(count)}</span>
      <CountBadge count={count} />
      <Icon name="chevron-right" size={24} strokeWidth={2.4} />
    </Link>
  )
}
