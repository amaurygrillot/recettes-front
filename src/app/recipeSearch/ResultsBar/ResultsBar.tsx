import { SortControl } from '../../../components/SortControl/SortControl'
import { Spinner } from '../../../components/Spinner/Spinner'
import type { SortKey, SortOrders } from '../../searchCriteria'
import type { RecipeFeed } from '../../useRecipeFeed'
import { strings } from '../strings'

export interface ResultsBarProps {
  feed: RecipeFeed
  sort: SortKey
  /** The orders this page offers. */
  sorts: SortOrders
  onSortChange: (sort: SortKey) => void
  sortAsList: boolean
  /** What the count line says for this many recipes found; without it the line holds only the sort. */
  countOf?: ((found: number) => string) | undefined
  /** The heading of the sort's sheet, when it is not the usual one. */
  sortTitle?: string | undefined
}

/** What the count line says: how many recipes, or that the answer is on its way. Nothing when it failed. */
function Count({ feed, countOf }: { feed: RecipeFeed; countOf: (found: number) => string }) {
  if (feed.status === 'failed') return null
  if (feed.status === 'loading' || feed.updating) {
    return (
      <span className="inline-flex items-center gap-2.5 text-body text-ink-800">
        <Spinner size={20} />
        {strings.results.searching}
      </span>
    )
  }
  const found = feed.status === 'ready' ? feed.total : 0
  return <span className="text-body font-bold text-ink-900">{countOf(found)}</span>
}

/** « 134 recettes » and the sort: the line that stays under the field while the list changes. */
export function ResultsBar({
  feed,
  sort,
  sorts,
  onSortChange,
  sortAsList,
  countOf,
  sortTitle,
}: ResultsBarProps) {
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2.5">
      <p role="status" aria-live="polite">
        {countOf !== undefined && <Count feed={feed} countOf={countOf} />}
      </p>
      <div className="ml-auto">
        <SortControl
          choices={sorts.offered.map((value) => ({ value, label: strings.sort.options[value] }))}
          value={sort}
          onChange={onSortChange}
          asList={sortAsList}
          title={sortTitle}
        />
      </div>
    </div>
  )
}
