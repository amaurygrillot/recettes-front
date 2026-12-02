import { Icon } from '../Icon/Icon'
import { strings } from './strings'

export interface AddToListButtonProps {
  recipeId: string
  recipeTitle: string
  /** Told which button asked: the sheet gives it the focus back when it closes. */
  onPress: (button: HTMLButtonElement) => void
}

/**
 * The button of a recipe card (L22): a cream round of 44 px in a target of 56, at the top left of the
 * photo, always visible. It is found by `data-add-to-list` when the focus has to come back to it.
 */
export function AddToListButton({ recipeId, recipeTitle, onPress }: AddToListButtonProps) {
  return (
    <button
      type="button"
      data-add-to-list={recipeId}
      aria-label={strings.name(recipeTitle)}
      onClick={(event) => {
        onPress(event.currentTarget)
      }}
      className="group/add grid size-14 cursor-pointer place-items-center rounded-full focus-visible:outline-0"
    >
      <span
        aria-hidden="true"
        className="grid size-11 place-items-center rounded-full border-2 border-ink-900 bg-paper-50 text-ink-900 shadow-stamp-xs outline-offset-3 outline-ink-900 group-focus-visible/add:outline-3 group-active/add:translate-0.5 group-active/add:bg-butter-100 group-active/add:shadow-none"
      >
        <Icon name="list-bullet" size={22} strokeWidth={2.4} />
      </span>
    </button>
  )
}
