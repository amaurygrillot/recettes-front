import { useRef, useState } from 'react'
import { Button } from '../../../../components/Button/Button'
import { Icon } from '../../../../components/Icon/Icon'
import { classNames } from '../../../../lib/classNames'
import {
  factorOf,
  ORIGINAL,
  type BaseYield,
  type QuantitySetting,
} from '../../../../lib/quantityFactor'
import { QuantityTabs, type QuantityTab } from './QuantityTabs'
import { RatioField } from './RatioField'
import { strings } from './strings'
import { announcementOf, summaryOf } from './sentences'
import { keepFocusInField } from './useTypedQuantity'
import { YieldCounter } from './YieldCounter'

export interface QuantityCardProps {
  /** What the recipe makes, when its author said it: without it there is the ratio only. */
  recipeYield: BaseYield | undefined
  /** A setting that applies to this recipe. */
  setting: QuantitySetting
  /** The setting comes from an earlier visit: the card says so. */
  restored: boolean
  onChange: (setting: QuantitySetting) => void
}

/**
 * « Adapter les quantités », between the ingredients' title and their first line. Once the amounts
 * are adapted the card turns butter, offers the way back and is followed by what is not adapted.
 * Give it the recipe's id as `key`: the tab and what is being typed belong to one recipe.
 */
export function QuantityCard({ recipeYield, setting, restored, onChange }: QuantityCardProps) {
  const [chosenTab, setChosenTab] = useState<QuantityTab>(() =>
    setting.kind === 'ratio' ? 'ratio' : 'count',
  )
  const [resets, setResets] = useState(0)
  // Nothing is said of a recipe nobody has touched yet; coming back to it is said.
  const [touched, setTouched] = useState(false)
  const card = useRef<HTMLDivElement>(null)
  const tab = recipeYield === undefined ? 'ratio' : chosenTab
  const adapted = setting.kind !== 'original'

  function choose(next: QuantitySetting) {
    setTouched(true)
    onChange(next)
  }

  function reset() {
    // The fields start again, without what was typed in them; the button that goes leaves the
    // focus to the card.
    setResets((count) => count + 1)
    choose(ORIGINAL)
    card.current?.focus()
  }

  return (
    <div className="flex flex-col gap-3.5">
      <p role="status" className="sr-only">
        {(adapted || touched) && announcementOf(recipeYield, setting)}
      </p>
      <div
        ref={card}
        role="group"
        aria-label={strings.card}
        tabIndex={-1}
        className={classNames(
          'flex flex-col gap-3 rounded-frame border-2 border-ink-900 p-3',
          adapted ? 'bg-butter-100' : 'bg-paper-50',
        )}
      >
        {restored && (
          <p className="flex items-center gap-2 text-detail">
            <Icon name="clock" size={22} />
            {strings.kept}
          </p>
        )}
        {recipeYield && (
          <QuantityTabs word={recipeYield.word} current={tab} onSelect={setChosenTab} />
        )}
        {recipeYield && tab === 'count' ? (
          <YieldCounter
            key={resets}
            recipeYield={recipeYield}
            setting={setting}
            onChange={choose}
          />
        ) : (
          <RatioField
            key={resets}
            factor={factorOf(setting, recipeYield?.count)}
            onChange={choose}
          />
        )}
        {adapted && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink-500 pt-1.5">
            <p className="min-w-0 text-detail font-bold wrap-anywhere">
              {summaryOf(recipeYield, setting, tab)}
            </p>
            {/* At the right even when a long line sends it below. */}
            <div className="ml-auto">
              <Button variant="quiet" size="medium" onMouseDown={keepFocusInField} onClick={reset}>
                {strings.reset(recipeYield?.count)}
              </Button>
            </div>
          </div>
        )}
      </div>
      {adapted && (
        <div className="flex items-start gap-2.5 rounded-m border-2 border-ink-900 bg-butter-100 px-3 py-2.5 text-detail">
          <Icon name="info" size={22} />
          <p className="min-w-0 flex-1">{strings.warning}</p>
        </div>
      )}
    </div>
  )
}
