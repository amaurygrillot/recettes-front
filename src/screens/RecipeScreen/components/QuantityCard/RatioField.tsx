import { useId } from 'react'
import { Icon } from '../../../../components/Icon/Icon'
import { FIELD_BORDERS } from '../../../../components/TextField/fieldStatus'
import { classNames } from '../../../../lib/classNames'
import { formatDecimal } from '../../../../lib/formatDecimal'
import { formatTimes } from '../../../../lib/formatYield'
import {
  MAX_FACTOR,
  MIN_FACTOR,
  ratioSetting,
  type QuantitySetting,
} from '../../../../lib/quantityFactor'
import { FieldRefusal } from './FieldRefusal'
import { strings } from './strings'
import { keepFocusInField, useTypedQuantity } from './useTypedQuantity'

export interface RatioFieldProps {
  /** What the amounts are multiplied by now. */
  factor: number
  onChange: (setting: QuantitySetting) => void
}

/** A ratio typed freely, in a field that is always there, with the common ones as chips under it. */
export function RatioField({ factor, onChange }: RatioFieldProps) {
  const id = useId()
  const refusalId = `${id}-refusal`
  const written = formatDecimal(factor)
  const choose = (ratio: number) => {
    onChange(ratioSetting(ratio))
  }
  const { inputProps, refused, discard } = useTypedQuantity({
    shown: written,
    range: { min: MIN_FACTOR, max: MAX_FACTOR },
    format: 'decimal',
    onValid: choose,
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        <label htmlFor={id} className="pb-1.5 text-body font-bold">
          {strings.ratio.label}
        </label>
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="text-title-3">
            {strings.ratio.sign}
          </span>
          <input
            {...inputProps}
            id={id}
            aria-describedby={refused ? refusalId : undefined}
            // `w-0`: a field's own default width would otherwise count in the least width of the
            // page's column, and make the page wider than a 320 px screen.
            className={classNames(
              'h-14 w-0 flex-1 rounded-m px-3.5 text-step font-bold text-ink-900',
              FIELD_BORDERS[refused ? 'error' : 'idle'],
            )}
          />
        </div>
        <FieldRefusal
          id={refusalId}
          message={refused ? strings.ratio.refused(formatTimes(factor)) : undefined}
        />
      </div>
      <div
        role="group"
        aria-label={strings.ratio.choices}
        className="grid grid-cols-2 gap-2 phone:grid-cols-4"
      >
        {strings.ratio.chips.map(({ ratio, label }) => {
          const chosen = factor === ratio
          return (
            <button
              key={ratio}
              type="button"
              aria-pressed={chosen}
              onMouseDown={keepFocusInField}
              onClick={() => {
                discard()
                choose(ratio)
              }}
              className={classNames(
                'inline-flex h-13 cursor-pointer items-center justify-center gap-1.5 rounded-pill border-2 border-ink-900 text-label whitespace-nowrap text-ink-900',
                chosen ? 'bg-butter-300 font-bold shadow-stamp-sm' : 'bg-paper-50',
              )}
            >
              {chosen && <Icon name="check" size={20} strokeWidth={3} />}
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
