import type { Ref } from 'react'
import type { StepView } from '../../../../app/recipeView'
import { Icon } from '../../../../components/Icon/Icon'
import { classNames } from '../../../../lib/classNames'
import { strings } from '../../strings'
import type { StepScrollHandlers } from '../../useStepScroll'
import { cookingColumn } from '../cookingColumn'
import { StepCard } from '../StepCard/StepCard'

export interface StepListProps {
  /** The element that scrolls. */
  ref: Ref<HTMLElement>
  handlers: StepScrollHandlers
  steps: readonly StepView[]
  /** The step in focus, counted from 1. */
  current: number
  besidePanel: boolean
  /** Say that the rest is further down. */
  hint: boolean
  onSelect: (step: number) => void
  onOpenPhoto: (step: StepView, position: number) => void
}

const FADE = 'pointer-events-none absolute inset-x-0 h-7 from-paper-100 to-paper-100/0'

/**
 * Every step, one under the other, in a list that snaps: half a screen of room before the first and after the
 * last lets each of them come to the middle. A 28 px fade at both ends says the list goes on; the scroll padding
 * of the same height keeps the first and last lines of a step taller than the list out from under it.
 */
export function StepList({
  ref,
  handlers,
  steps,
  current,
  besidePanel,
  hint,
  onSelect,
  onOpenPhoto,
}: StepListProps) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <section
        ref={ref}
        aria-label={strings.stepsList}
        {...handlers}
        className="min-h-0 flex-1 snap-y snap-mandatory scroll-py-7 overflow-y-auto overscroll-y-contain tablet:px-7"
      >
        <div aria-hidden="true" className="h-1/2" />
        <ol className={classNames('flex flex-col gap-1.5 px-2', cookingColumn(besidePanel))}>
          {steps.map((step) => (
            <StepCard
              key={step.number}
              step={step}
              current={step.number === current}
              threaded={step.number < steps.length}
              onSelect={() => {
                onSelect(step.number)
              }}
              onOpenPhoto={(position) => {
                onOpenPhoto(step, position)
              }}
            />
          ))}
        </ol>
        <div aria-hidden="true" className="h-1/2" />
      </section>
      <div aria-hidden="true" className={classNames(FADE, 'top-0 bg-linear-to-b')} />
      <div aria-hidden="true" className={classNames(FADE, 'bottom-0 bg-linear-to-t')} />
      {hint && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center px-4">
          <p className="inline-flex items-center gap-2.5 rounded-pill border-2 border-dashed border-ink-500 bg-paper-200 px-4 py-2 text-detail font-bold text-ink-800">
            <Icon name="chevron-down" />
            {strings.scrollHint}
          </p>
        </div>
      )}
    </div>
  )
}
