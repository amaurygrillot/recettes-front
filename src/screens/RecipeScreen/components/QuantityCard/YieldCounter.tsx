import { useId, useRef, type RefObject } from 'react'
import { IconButton } from '../../../../components/IconButton/IconButton'
import { FIELD_BORDERS } from '../../../../components/TextField/fieldStatus'
import { classNames } from '../../../../lib/classNames'
import {
  adjacentCounts,
  countRange,
  countSetting,
  yieldCount,
  type BaseYield,
  type QuantitySetting,
} from '../../../../lib/quantityFactor'
import { FieldRefusal } from './FieldRefusal'
import { strings } from './strings'
import { useTypedQuantity } from './useTypedQuantity'

export interface YieldCounterProps {
  recipeYield: BaseYield
  setting: QuantitySetting
  onChange: (setting: QuantitySetting) => void
}

/** Wide enough for the largest yield of the recipe, so that it neither clips nor jumps. */
function fieldWidth(largest: number, around: boolean): string {
  if (largest >= 1000) return 'w-22'
  // Two digits are narrower beside « environ », as drawn.
  return around && largest < 100 ? 'w-13' : 'w-18'
}

/** How much to cook: « − », the number, which can be typed (from 12 to 24 biscuits), and « + ». */
export function YieldCounter({ recipeYield, setting, onChange }: YieldCounterProps) {
  const id = useId()
  const { count: baseCount, word } = recipeYield
  const range = countRange(baseCount)
  const { count, exact } = yieldCount(setting, baseCount)
  const { less, more } = adjacentCounts(setting, baseCount)
  const choose = (chosen: number) => {
    onChange(countSetting(chosen, baseCount))
  }
  const { inputProps, editing, refused, discard } = useTypedQuantity({
    shown: String(count),
    range,
    format: 'whole',
    onValid: choose,
  })
  const lessButton = useRef<HTMLButtonElement>(null)
  const moreButton = useRef<HTMLButtonElement>(null)
  const step = (side: 'less' | 'more', other: RefObject<HTMLButtonElement | null>) => {
    const target = side === 'less' ? less : more
    if (target === undefined) return
    discard()
    // At a bound the button pressed goes inactive, which would drop the focus: the other takes it.
    const next = countSetting(target, baseCount)
    if (adjacentCounts(next, baseCount)[side] === undefined) other.current?.focus()
    onChange(next)
  }

  const around = !exact && !editing
  const label = strings.counter.label(word)
  const aroundId = `${id}-around`
  const wordId = `${id}-word`
  const refusalId = `${id}-refusal`
  const refusal = refused
    ? strings.counter.refused(range.min, range.max, count, exact, word)
    : undefined

  return (
    <div className="flex flex-col">
      <div
        role="group"
        aria-label={label}
        className={classNames('flex items-center', around ? 'gap-1.5' : 'gap-3')}
      >
        <IconButton
          ref={lessButton}
          label={strings.counter.less}
          icon="minus"
          disabled={less === undefined}
          onClick={() => {
            step('less', moreButton)
          }}
        />
        {/* A long word of the author's goes under the number rather than widening the page. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-1.5">
          {around && (
            <span id={aroundId} className="text-body font-bold">
              {strings.counter.around}
            </span>
          )}
          <input
            {...inputProps}
            aria-label={label}
            aria-describedby={[around && aroundId, wordId, refused && refusalId]
              .filter(Boolean)
              .join(' ')}
            className={classNames(
              'h-14 rounded-m text-center font-title text-page-title text-ink-900',
              fieldWidth(range.max, around),
              FIELD_BORDERS[refused ? 'error' : 'idle'],
            )}
          />
          <span id={wordId} className="min-w-0 text-body font-bold wrap-anywhere">
            {strings.counter.word(word)}
          </span>
        </div>
        <IconButton
          ref={moreButton}
          label={strings.counter.more}
          icon="plus"
          variant="active"
          disabled={more === undefined}
          onClick={() => {
            step('more', lessButton)
          }}
        />
      </div>
      <FieldRefusal id={refusalId} message={refusal} />
    </div>
  )
}
