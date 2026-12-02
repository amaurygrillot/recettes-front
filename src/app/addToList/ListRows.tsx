import type { KeyboardEvent } from 'react'
import { LIST_RECIPES_MAX, type RecipeList } from '../../api/lists'
import { Icon } from '../../components/Icon/Icon'
import { ListCheckRow } from '../../components/ListCheckRow/ListCheckRow'
import { formatRecipeCount } from '../../lib/formatRecipeCount'
import { strings } from './strings'

/** A sentence that concerns all the rows: a list that is gone, a list just made, the limit of fifty. */
export function SheetNote({ children }: { children: string }) {
  return (
    <p className="flex items-start gap-2.5 rounded-notice border-2 border-ink-900 bg-butter-100 px-3 py-2.5 text-notice font-bold break-words text-ink-900">
      <span className="mt-px shrink-0">
        <Icon name="info" size={22} />
      </span>
      <span className="min-w-0">{children}</span>
    </p>
  )
}

export interface ListRowsProps {
  lists: readonly RecipeList[]
  /** The lists whose change is on its way. */
  pending: ReadonlySet<string>
  /** Why a row's last change did not go through. */
  errors: ReadonlyMap<string, string>
  onToggle: (list: RecipeList) => void
  /** The checkbox of each row, to give one the focus. */
  rowRef: (listId: string) => (input: HTMLInputElement | null) => void
}

/** ↑ and ↓ move from a box to the next, as in a list of choices (L13); Tab does too. */
function moveWithArrows(event: KeyboardEvent<HTMLInputElement>): void {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (step === undefined) return
  event.preventDefault()
  const list = event.currentTarget.closest('ul')
  const boxes = [...(list?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? [])]
  boxes[boxes.indexOf(event.currentTarget) + step]?.focus()
}

/** The member's lists as boxes: ticked when the list holds the recipe. */
export function ListRows({ lists, pending, errors, onToggle, rowRef }: ListRowsProps) {
  return (
    <ul aria-label={strings.rows}>
      {lists.map((list) => {
        const holds = list.containsRecipe === true
        const full = !holds && list.recipeCount >= LIST_RECIPES_MAX
        const count = formatRecipeCount(list.recipeCount)
        return (
          <ListCheckRow
            key={list.id}
            emoji={list.emoji}
            name={list.name}
            detail={full ? strings.fullDetail(count) : count}
            label={full ? strings.fullName(list.name, count) : strings.rowName(list.name, count)}
            checked={holds}
            busy={pending.has(list.id)}
            full={full}
            error={errors.get(list.id)}
            onToggle={() => {
              onToggle(list)
            }}
            onKeyDown={moveWithArrows}
            inputRef={rowRef(list.id)}
          />
        )
      })}
    </ul>
  )
}
