import type { IngredientLine } from '../../lib/ingredientLine'
import { scaleQuantity } from '../../lib/scaleQuantity'

export interface IngredientTextProps {
  line: IngredientLine
  /** What the amounts are multiplied by: at 1 the line is written as its author did. */
  factor: number
  /** Where the line is read, which sets the note's size: the recipe page or the list to tick. */
  place?: 'page' | 'checklist'
}

const NOTES = { page: 'text-label text-ink-700', checklist: 'text-body text-ink-800' }

/**
 * What a line says before its note: « **250** g de farine ». An adapted amount is highlighted, with
 * its unit when that is an abbreviation (« 375 g », but « 2 » pincée). The name and the unit stay
 * as typed, with no plural added.
 */
function Amount({ line, factor }: Pick<IngredientTextProps, 'line' | 'factor'>) {
  const { quantity, unit, name, stored } = line
  if (factor === 1 || stored === undefined) {
    return (
      <>
        {quantity !== undefined && <b>{quantity} </b>}
        {unit}
        {name}
      </>
    )
  }
  const abbreviation = stored.abbreviated ? stored.unit : undefined
  return (
    <>
      <mark className="-mx-0.5 rounded-s bg-butter-200 px-1.25 py-px text-inherit">
        <b>{scaleQuantity(stored.quantity, stored.unit, factor)}</b>
        {abbreviation !== undefined && ` ${abbreviation}`}
      </mark>{' '}
      {/* With its abbreviation gone to the number, the unit leaves only « de » or « d' ». */}
      {abbreviation === undefined ? unit : unit?.slice(abbreviation.length).trimStart()}
      {name}
    </>
  )
}

/** An ingredient line with its quantity in bold and its note quieter. */
export function IngredientText({ line, factor, place = 'page' }: IngredientTextProps) {
  return (
    <>
      <Amount line={line} factor={factor} />
      {line.note !== undefined && <span className={NOTES[place]}> {line.note}</span>}
    </>
  )
}
