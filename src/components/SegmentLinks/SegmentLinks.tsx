import { Link } from 'react-router'
import { classNames } from '../../lib/classNames'
import { segmentClassName, SEGMENTS_FRAME } from './segmentStyles'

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

/**
 * Two or three pages side by side under a title. Links, not tabs (each has its address and its
 * `aria-current`): 56 px high and of equal widths on a phone, the width of their words (148 px at
 * least each) from a tablet.
 */
export function SegmentLinks({ label, segments }: SegmentLinksProps) {
  return (
    <nav aria-label={label} className={classNames(SEGMENTS_FRAME, 'tablet:w-fit')}>
      {segments.map((segment, position) => (
        <Link
          key={segment.to}
          to={segment.to}
          aria-current={segment.current ? 'page' : undefined}
          className={classNames(
            segmentClassName(segment.current, position),
            'tablet:min-w-37 tablet:flex-none tablet:px-4',
          )}
        >
          {segment.label}
        </Link>
      ))}
    </nav>
  )
}
