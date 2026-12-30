import { Link } from 'react-router'
import { classNames } from '../../lib/classNames'

export interface LinkSegment {
  label: string
  to: string
  /** The one being shown. */
  current: boolean
}

export interface SegmentLinksProps {
  /** The name of the navigation. */
  label: string
  segments: readonly LinkSegment[]
}

const BASE =
  'flex h-14 min-w-0 flex-1 items-center justify-center px-2 text-body whitespace-nowrap focus-visible:-outline-offset-7'
const ACTIVE = 'bg-butter-300 font-bold text-ink-900'
const IDLE = 'bg-paper-50 text-ink-800 active:bg-butter-100'

/**
 * Two or three pages side by side under a title. Links, not tabs (each has its address and its
 * `aria-current`): 56 px high and of equal widths on a phone, the width of their words (148 px at
 * least each) from a tablet.
 */
export function SegmentLinks({ label, segments }: SegmentLinksProps) {
  return (
    <nav
      aria-label={label}
      className="flex overflow-hidden rounded-soft border-2 border-ink-900 bg-paper-50 tablet:w-fit"
    >
      {segments.map((segment, position) => (
        <Link
          key={segment.to}
          to={segment.to}
          aria-current={segment.current ? 'page' : undefined}
          className={classNames(
            BASE,
            'tablet:min-w-37 tablet:flex-none tablet:px-4',
            position > 0 && 'border-l-2 border-ink-900',
            segment.current ? ACTIVE : IDLE,
          )}
        >
          {segment.label}
        </Link>
      ))}
    </nav>
  )
}
