import { classNames } from '../../lib/classNames'

/** The frame of segments side by side, links (`SegmentLinks`) or buttons (`SegmentButtons`). */
export const SEGMENTS_FRAME =
  'flex overflow-hidden rounded-soft border-2 border-ink-900 bg-paper-50'

/** One of them, 56 px high; `position` counts from 0. */
export function segmentClassName(current: boolean, position: number): string {
  return classNames(
    'flex h-14 min-w-0 flex-1 items-center justify-center px-2 text-body whitespace-nowrap focus-visible:-outline-offset-7',
    position > 0 && 'border-l-2 border-ink-900',
    current
      ? 'bg-butter-300 font-bold text-ink-900'
      : 'bg-paper-50 text-ink-800 active:bg-butter-100',
  )
}
