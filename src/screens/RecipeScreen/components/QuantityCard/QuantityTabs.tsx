import { classNames } from '../../../../lib/classNames'
import { strings } from './strings'

export type QuantityTab = 'count' | 'ratio'

export interface QuantityTabsProps {
  /** The recipe's word, which names the first tab. */
  word: string
  current: QuantityTab
  onSelect: (tab: QuantityTab) => void
}

/** The two ways of adapting a recipe: by what it yields, or by a ratio. */
export function QuantityTabs({ word, current, onSelect }: QuantityTabsProps) {
  const tabs = [
    { id: 'count', label: strings.tabs.yield(word) },
    { id: 'ratio', label: strings.tabs.ratio },
  ] as const

  return (
    <div
      role="group"
      aria-label={strings.tabs.group}
      className="flex overflow-hidden rounded-soft border-2 border-ink-900 bg-paper-50"
    >
      {tabs.map((tab, position) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === current}
          onClick={() => {
            onSelect(tab.id)
          }}
          className={classNames(
            'min-h-13 min-w-0 flex-1 cursor-pointer px-2 text-body wrap-anywhere hyphens-auto focus-visible:-outline-offset-7',
            position > 0 && 'border-l-2 border-ink-900',
            tab.id === current ? 'bg-butter-300 font-bold text-ink-900' : 'text-ink-800',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
