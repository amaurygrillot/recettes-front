import { useId, useState } from 'react'
import { BottomSheet } from '../BottomSheet/BottomSheet'
import { Icon } from '../Icon/Icon'
import { RadioRow } from '../RadioRow/RadioRow'
import { strings } from './strings'

export interface SortChoice<Value extends string> {
  value: Value
  /** As listed: « Titre A → Z ». */
  label: string
}

export interface SortControlProps<Value extends string> {
  /** The orders offered, as they are listed. */
  choices: readonly SortChoice<Value>[]
  value: Value
  onChange: (value: Value) => void
  /** From 1024 px the list is the browser's own, under the button; below, a sheet of radio buttons. */
  asList: boolean
  /** The sheet's heading, when it is not « Trier ». */
  title?: string | undefined
}

/** « Trier : Plus récentes ⌄ »: opens the orders offered, in a sheet on a phone and as a list on a desktop. */
export function SortControl<Value extends string>({
  choices,
  value,
  onChange,
  asList,
  title = strings.title,
}: SortControlProps<Value>) {
  const [open, setOpen] = useState(false)
  const selectId = useId()
  const label = choices.find((choice) => choice.value === value)?.label

  if (asList) {
    return (
      <label
        htmlFor={selectId}
        className="relative inline-flex h-14 items-center gap-1.5 rounded-m border-2 border-transparent px-2.5 text-body font-bold text-ink-900 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ink-900"
      >
        <span className="font-normal text-ink-800">{strings.prefix}</span>{' '}
        <select
          id={selectId}
          value={value}
          onChange={(event) => {
            const chosen = choices.find((choice) => choice.value === event.target.value)
            if (chosen !== undefined) onChange(chosen.value)
          }}
          className="cursor-pointer appearance-none bg-transparent pr-7 font-bold outline-none"
        >
          {choices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2">
          <Icon name="chevron-down" size={22} strokeWidth={2.6} />
        </span>
      </label>
    )
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true)
        }}
        className="inline-flex h-14 shrink-0 cursor-pointer items-center gap-1.5 rounded-m border-2 border-transparent pr-1.5 pl-2.5 text-body font-bold whitespace-nowrap text-ink-900 focus-visible:outline-offset-3 active:bg-paper-200"
      >
        <span className="font-normal text-ink-800">{strings.prefix}</span> {label}
        <Icon name="chevron-down" size={22} strokeWidth={2.6} />
      </button>
      <BottomSheet open={open} onOpenChange={setOpen} title={title}>
        <fieldset className="pb-2">
          <legend className="sr-only">{strings.legend}</legend>
          {choices.map((choice) => (
            <RadioRow
              key={choice.value}
              name="sort"
              value={choice.value}
              label={choice.label}
              checked={value === choice.value}
              // A touch on a row applies it and closes the sheet: there is nothing else to decide.
              onChange={() => {
                onChange(choice.value)
                setOpen(false)
              }}
            />
          ))}
        </fieldset>
      </BottomSheet>
    </>
  )
}
