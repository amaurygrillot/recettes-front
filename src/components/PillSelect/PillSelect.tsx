import { useId } from 'react'
import { Icon } from '../Icon/Icon'

export interface PillSelectOption<Value extends string> {
  value: Value
  label: string
}

export interface PillSelectProps<Value extends string> {
  /** Said to assistive technology; the choice shown is enough for the eye. */
  label: string
  options: readonly PillSelectOption<Value>[]
  value: Value
  onChange: (value: Value) => void
}

/** « 30 jours ⌄ »: a filter of a list, with the system's own choices. */
export function PillSelect<Value extends string>({
  label,
  options,
  value,
  onChange,
}: PillSelectProps<Value>) {
  const id = useId()
  return (
    <div className="relative inline-flex max-w-full text-ink-900">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const chosen = options.find((option) => option.value === event.target.value)
          if (chosen !== undefined) onChange(chosen.value)
        }}
        className="h-14 max-w-full cursor-pointer appearance-none rounded-pill border-2 border-ink-900 bg-paper-50 pr-11 pl-4.5 text-body text-ink-900 hover:bg-butter-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2">
        <Icon name="chevron-down" size={22} strokeWidth={2.4} />
      </span>
    </div>
  )
}
