import { createPortal } from 'react-dom'
import { DangerSheet } from '../../../app/admin/DangerSheet'
import { useBottomSlot } from '../../../app/bottomSlot'
import { RecipeLayout } from '../../../app/recipePage/RecipeLayout'
import type { RecipeView } from '../../../app/recipeView'
import { Button } from '../../../components/Button/Button'
import { DashedNote } from '../../../components/DashedNote/DashedNote'
import { DESKTOP_QUERY } from '../../../lib/breakpoints'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { strings } from '../strings'
import { useModeration } from '../useModeration'
import { RecentVisits } from './RecentVisits'

export interface ModeratedRecipeProps {
  recipe: RecipeView
  /** In how many lists it is, everybody's together. */
  listCount: number
  /** Over the last 30 days. */
  recentVisits: number
}

/** The page of the site, to read, without what a member does with it: only the moderation is added. */
export function ModeratedRecipe({ recipe, listCount, recentVisits }: ModeratedRecipeProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const slot = useBottomSlot()
  const moderation = useModeration(recipe)
  const hidden = recipe.hiddenOn !== undefined
  const { deletion } = moderation

  function toggleWord(): string {
    if (moderation.hiding) return strings.pending
    return hidden ? strings.show : strings.hide
  }
  const buttons = (
    <div role="group" aria-label={strings.moderation} className="flex flex-wrap gap-3 *:flex-1">
      <Button
        variant={hidden ? 'primary' : 'secondary'}
        size="medium"
        busy={moderation.hiding}
        {...(!moderation.hiding && { icon: hidden ? 'eye' : 'eye-off' })}
        onClick={() => {
          moderation.hide(!hidden)
        }}
      >
        {toggleWord()}
      </Button>
      <Button variant="danger-outline" size="medium" icon="trash" onClick={deletion.ask}>
        {strings.delete}
      </Button>
    </div>
  )

  return (
    <>
      {recipe.hiddenOn !== undefined && (
        <DashedNote icon="eye-off">{strings.hiddenOn(recipe.hiddenOn)}</DashedNote>
      )}
      <RecipeLayout
        recipe={recipe}
        headingActions={
          <>
            <RecentVisits recipeId={recipe.id} count={recentVisits} />
            {desktop && buttons}
          </>
        }
      />
      {!desktop &&
        slot !== null &&
        createPortal(
          <div className="border-t-2 border-ink-900 bg-paper-50 px-4 py-3">{buttons}</div>,
          slot,
        )}
      <DangerSheet
        open={deletion.open}
        title={strings.deletion.title}
        facts={[
          { label: strings.deletion.recipe, value: recipe.title },
          {
            label: strings.deletion.author,
            value: recipe.authorName ?? strings.deletion.unknownAuthor,
          },
          { label: strings.deletion.lists, value: strings.deletion.listCount(listCount) },
        ]}
        warning={hidden ? strings.deletion.warning : strings.deletion.warningWithChoice}
        word={recipe.title}
        confirm={strings.deletion.confirm}
        codeOptional
        pending={deletion.pending}
        onSubmit={deletion.confirm}
        onClose={deletion.close}
      />
    </>
  )
}
