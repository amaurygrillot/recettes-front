import type { ReactNode } from 'react'
import type { IngredientGroupView } from '../../../../app/recipeView'
import { IngredientText } from '../../../../components/IngredientText/IngredientText'
import { strings } from '../../strings'

export interface IngredientsSectionProps {
  groups: readonly IngredientGroupView[]
  /** What the amounts are multiplied by. */
  factor: number
  /** The setting that adapts them, between the title and the first line. */
  adjustment: ReactNode
}

/**
 * The ingredients in groups with a heading (« Pour la pâte »), a line each with its quantity in
 * bold and its note quieter, in the largest text of the page since this is read at the stove.
 */
export function IngredientsSection({ groups, factor, adjustment }: IngredientsSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-title text-page-title text-ink-900">{strings.ingredients.title}</h2>
      {adjustment}
      {groups.map((group, position) => (
        // A group has no id of its own; the list is written once and never reordered here.
        <div key={`${position}-${group.title ?? ''}`} className="flex flex-col">
          {group.title !== undefined && (
            <h3 className="mt-3.5 font-title text-title-3 text-ink-900">{group.title}</h3>
          )}
          <ul>
            {group.lines.map((line, lineNumber) => (
              <li
                key={`${lineNumber}-${line.name}`}
                className="border-b border-dashed border-ink-500 py-3.25 text-step text-ink-900"
              >
                <IngredientText line={line} factor={factor} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
