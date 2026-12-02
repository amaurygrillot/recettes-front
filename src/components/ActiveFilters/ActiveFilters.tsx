import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import { LockedChip, type LockedChipProps } from '../LockedChip/LockedChip'
import { RemovableChip } from '../RemovableChip/RemovableChip'
import { strings } from './strings'

export interface ActiveFilter {
  key: string
  /** As shown: « Desserts ». */
  label: string
  /** As named: « Retirer le filtre Desserts ». */
  removeLabel: string
  onRemove: () => void
}

export interface ActiveFiltersProps {
  filters: readonly ActiveFilter[]
  /** A filter that cannot be removed (« Mes recettes », a list): kept first. */
  locked?: LockedChipProps | undefined
  /** What comes before the chips on the same row: a tablet's « Filtres » button on a list. */
  leading?: ReactNode
  onClearAll: () => void
}

/** The filters in force, one touch each to drop; « Tout effacer » once there are two. */
export function ActiveFilters({ filters, locked, leading, onClearAll }: ActiveFiltersProps) {
  if (filters.length === 0 && locked === undefined && leading === undefined) return null

  return (
    <div className="-mx-4 -mt-1 scrollbar-hidden flex items-center gap-2.5 overflow-x-auto px-4 pt-1.5 pb-2 tablet:-mx-8 tablet:px-8 desktop:mx-0 desktop:px-0.5">
      {leading}
      {locked !== undefined && <LockedChip {...locked} />}
      {filters.map((filter) => (
        <RemovableChip
          key={filter.key}
          label={filter.label}
          removeLabel={filter.removeLabel}
          onRemove={filter.onRemove}
        />
      ))}
      {filters.length >= 2 && (
        // On one line: the row scrolls sideways when the chips fill it.
        <div className="shrink-0 whitespace-nowrap">
          <Button variant="quiet" size="medium" onClick={onClearAll}>
            {strings.clearAll}
          </Button>
        </div>
      )}
    </div>
  )
}
