import { Icon } from '../Icon/Icon'

/** How a number moved: the arrow never goes without its words (« 2 de plus »). */
export interface Change {
  direction: 'up' | 'down' | 'same'
  words: string
}

export function ChangeMark({ change: { direction, words } }: { change: Change }) {
  return (
    <span className="inline-flex items-center gap-1 text-detail text-ink-700">
      {direction !== 'same' && (
        <span className="shrink-0 text-ink-900">
          <Icon
            name={direction === 'up' ? 'chevron-up' : 'chevron-down'}
            size={20}
            strokeWidth={3}
          />
        </span>
      )}
      {words}
    </span>
  )
}
