import { Button } from '../Button/Button'
import { CountBadge } from '../CountBadge/CountBadge'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import { strings } from './strings'

export interface FiltersButtonProps {
  /** How many filters are in force: the button is yellow and counts them when there are some. */
  count: number
  /** From 600 px the button carries its word, as designed. */
  labelled: boolean
  /** Opens the search on its filters. */
  onOpen: () => void
}

/** « Filtres » on a page of results (a search, a list) on a phone and a tablet: it opens the search over it. */
export function FiltersButton({ count, labelled, onOpen }: FiltersButtonProps) {
  const label = count > 0 ? strings.buttonActive(count) : strings.button

  return labelled ? (
    <Button
      variant={count > 0 ? 'primary' : 'secondary'}
      size="medium"
      aria-label={label}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <Icon name="filter" />
      {strings.button}
      {count > 0 && <CountBadge count={count} />}
    </Button>
  ) : (
    <IconButton
      label={label}
      icon="filter"
      variant={count > 0 ? 'active' : 'outlined'}
      badge={count}
      aria-haspopup="dialog"
      onClick={onOpen}
    />
  )
}
