import type { StepView } from '../../../../app/recipeView'
import { RichTextView } from '../../../../components/RichTextView/RichTextView'
import { StepNumber } from '../../../../components/StepNumber/StepNumber'
import { classNames } from '../../../../lib/classNames'
import { strings } from '../../strings'
import { StepPhotos } from './StepPhotos'

export interface StepCardProps {
  step: StepView
  /** The step being cooked: a card, a yellow number and ink text; the others are plain and brown. */
  current: boolean
  /** Another step follows: the thread leads down to its number. */
  threaded: boolean
  /** The card was touched: this step is the one to cook. */
  onSelect: () => void
  onOpenPhoto: (position: number) => void
}

/**
 * One step of the list, laid out the same with the focus or without it (nothing moves when it passes on): the
 * number on its thread, the instruction in the biggest text of the app (22/34), then the photos. The whole card
 * is touched through a button laid over it, under the photos, which keep their own touch.
 */
export function StepCard({ step, current, threaded, onSelect, onOpenPhoto }: StepCardProps) {
  const { number, photos } = step

  return (
    <li
      data-step={number}
      aria-current={current ? 'step' : undefined}
      className={classNames(
        // `isolate`: the photos stand above this card's button, not above the list's fades and hint.
        'relative isolate flex snap-center gap-2.5 rounded-frame border-2 p-2.5',
        current ? 'border-ink-900 bg-paper-50 shadow-stamp' : 'border-transparent',
      )}
    >
      <StepNumber number={number} threaded={threaded} variant={current ? 'current' : 'other'} />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-px">
        <h2 className="sr-only">{strings.stepName(number)}</h2>
        <div className="tablet:max-w-140">
          <RichTextView html={step.html} size="step" tone={current ? 'ink' : 'soft'} />
        </div>
        {photos.length > 0 && (
          <StepPhotos step={number} photos={photos} dimmed={!current} onOpen={onOpenPhoto} />
        )}
      </div>
      <button
        type="button"
        data-select=""
        aria-label={strings.goToStep(number)}
        onClick={onSelect}
        className="absolute inset-0 cursor-pointer rounded-frame"
      />
    </li>
  )
}
