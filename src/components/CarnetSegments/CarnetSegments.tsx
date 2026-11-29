import { Link } from 'react-router'
import { classNames } from '../../lib/classNames'
import { strings } from './strings'

export type CarnetSegment = 'recipes' | 'lists'

export interface CarnetSegmentsProps {
  /** The segment being shown. */
  current: CarnetSegment
  /** The address of each segment. */
  recipesPath: string
  listsPath: string
}

const BASE =
  'flex h-14 min-w-0 flex-1 items-center justify-center px-2 text-body whitespace-nowrap focus-visible:-outline-offset-7'
const ACTIVE = 'bg-butter-300 font-bold text-ink-900'
const IDLE = 'bg-paper-50 text-ink-800 active:bg-butter-100'

/**
 * The two segments of the carnet under the title: « Mes recettes » and « Mes listes ». Two links, not
 * tabs (each has its address and its `aria-current`), in a navigation named « Carnet »: 56 px high and 50 / 50
 * on a phone, the width of their words (148 px at least each) from a tablet.
 */
export function CarnetSegments({ current, recipesPath, listsPath }: CarnetSegmentsProps) {
  const segments = [
    { id: 'recipes', label: strings.recipes, to: recipesPath },
    { id: 'lists', label: strings.lists, to: listsPath },
  ] as const

  return (
    <nav
      aria-label={strings.navigation}
      className="flex overflow-hidden rounded-segmented border-2 border-ink-900 bg-paper-50 tablet:w-fit"
    >
      {segments.map((segment, position) => (
        <Link
          key={segment.id}
          to={segment.to}
          aria-current={segment.id === current ? 'page' : undefined}
          className={classNames(
            BASE,
            'tablet:min-w-37 tablet:flex-none tablet:px-4',
            position > 0 && 'border-l-2 border-ink-900',
            segment.id === current ? ACTIVE : IDLE,
          )}
        >
          {segment.label}
        </Link>
      ))}
    </nav>
  )
}
