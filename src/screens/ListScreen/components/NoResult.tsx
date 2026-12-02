import { Button } from '../../../components/Button/Button'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { Mascot } from '../../../components/Mascot/Mascot'
import { strings } from '../strings'

const { noResult } = strings

export interface NoResultProps {
  /** The words searched, when some were typed. */
  words: string
  list: string
  /** Takes every criterion away, and keeps the list. */
  onClear: () => void
}

/** A search that finds nothing in a list that has recipes: the list is not empty, the search is. */
export function NoResult({ words, list, onClear }: NoResultProps) {
  return (
    <EmptyState
      size="compact"
      illustration={<Mascot mood="lost" size="large" />}
      title={words === '' ? noResult.titleFilters : noResult.title(words)}
      description={noResult.description(list)}
    >
      <Button variant="secondary" fullWidth onClick={onClear}>
        {noResult.clear}
      </Button>
    </EmptyState>
  )
}
