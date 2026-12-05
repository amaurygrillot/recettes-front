import { classNames } from '../../lib/classNames'

export interface StepNumberProps {
  number: number
  /** Another step follows: a dashed thread leads down to its number. */
  threaded?: boolean
  /** `recipe` on the recipe page; in the step-by-step mode, the step in focus (`current`) or any other one. */
  variant?: 'recipe' | 'current' | 'other'
}

const DISCS = {
  recipe: 'border-ink-900 bg-butter-200',
  current: 'border-ink-900 bg-butter-300',
  other: 'border-ink-500 bg-paper-100',
}

/**
 * The number of a step: a disc in the left margin, level with the first line of the instruction, with
 * the thread to the next step under it. It takes no height of its own, and it is decoration: assistive
 * technology gets the number from the list of the steps and its headings.
 */
export function StepNumber({ number, threaded = false, variant = 'recipe' }: StepNumberProps) {
  return (
    <div aria-hidden="true" className="flex w-9 flex-none flex-col items-center">
      <span
        className={classNames(
          'grid size-9 flex-none place-items-center rounded-full border-2 font-title text-body leading-none font-extrabold text-ink-900',
          DISCS[variant],
        )}
      >
        {number}
      </span>
      {threaded && (
        <span
          data-thread=""
          className="mt-1 min-h-2.5 flex-1 border-l-2 border-dashed border-ink-500"
        />
      )}
    </div>
  )
}
