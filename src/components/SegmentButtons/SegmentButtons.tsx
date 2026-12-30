import { segmentClassName, SEGMENTS_FRAME } from '../SegmentLinks/segmentStyles'

export interface SegmentButtonsProps<Value extends string> {
  /** The name of the group. */
  label: string
  options: readonly { value: Value; label: string }[]
  value: Value
  /** Also called for the one already chosen: « Autre » opens its dates again. */
  onChoose: (value: Value) => void
}

/** A few choices side by side, one of them made: what the page is about (« 7 j », « 30 j »). */
export function SegmentButtons<Value extends string>({
  label,
  options,
  value,
  onChoose,
}: SegmentButtonsProps<Value>) {
  return (
    <div role="group" aria-label={label} className={SEGMENTS_FRAME}>
      {options.map((option, position) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => {
            onChoose(option.value)
          }}
          className={`${segmentClassName(option.value === value, position)} cursor-pointer desktop:px-5`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
