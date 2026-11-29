import { Icon } from '../Icon/Icon'

export interface LockedChipProps {
  /** What is fixed: « Mes recettes », or the name of a list (one line, « … » when it is too long). */
  label: string
  /** Said after the label to assistive technology, which does not see the padlock: « verrouillé ». */
  lockedLabel?: string | undefined
  /** Said before it instead, where the label alone would not say what it is: « Liste verrouillée : ». */
  lockedPrefix?: string | undefined
}

/** A filter that cannot be removed, shown so that the reader sees why the list is what it is. Not a control. */
export function LockedChip({ label, lockedLabel, lockedPrefix }: LockedChipProps) {
  return (
    <span className="inline-flex h-13 max-w-full shrink-0 items-center gap-2 rounded-pill border-2 border-ink-900 bg-butter-300 pr-4.5 pl-3.5 text-body font-bold whitespace-nowrap text-ink-900">
      <Icon name="lock" size={22} strokeWidth={2.4} />
      {lockedPrefix !== undefined && <span className="sr-only">{lockedPrefix} </span>}
      <span className="min-w-0 truncate">
        {label}
        {lockedLabel !== undefined && <span className="sr-only"> {lockedLabel}</span>}
      </span>
    </span>
  )
}
