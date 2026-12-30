import type { ReactNode } from 'react'
import { useSession } from '../../../../api/session'
import { AddToListPageButton } from '../../../../app/addToList/AddToListPageButton'
import { canManageRecipe } from '../../../../app/navigation'
import { useQuantitySetting } from '../../../../app/useQuantitySetting'
import { RecipeDeletionDialogs } from '../../../../app/RecipeDeletionDialogs'
import { useRecipeDeletion } from '../../../../app/useRecipeDeletion'
import { DashedNote } from '../../../../components/DashedNote/DashedNote'
import { DeletionFailureBanner } from '../../../../components/DeletionFailureBanner/DeletionFailureBanner'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { DESKTOP_QUERY } from '../../../../lib/breakpoints'
import { useMediaQuery } from '../../../../lib/useMediaQuery'
import { paths } from '../../../../app/paths'
import { RecipeLayout } from '../../../../app/recipePage/RecipeLayout'
import type { RecipeView } from '../../../../app/recipeView'
import { strings } from '../../strings'
import { CookingEntry } from '../CookingEntry/CookingEntry'
import { QuantityCard } from '../QuantityCard/QuantityCard'
import { ManageButtons } from '../ManageRecipe/ManageButtons'
import { ManageMenu } from '../ManageRecipe/ManageMenu'

export interface ReadyRecipeProps {
  recipe: RecipeView
  /** The way back, drawn over the photo. */
  backButton: ReactNode
}

/**
 * A recipe that has arrived: the photos, the title block, the ingredients with the way into
 * step-by-step cooking, the preparation and the cook's tip. The same content for everybody; only
 * the author and an administrator also see how to change or delete it.
 */
export function ReadyRecipe({ recipe, backButton }: ReadyRecipeProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const session = useSession()
  const mayManage = canManageRecipe(session, recipe.authorId)
  const isAuthor = session.status === 'member' && session.userId === recipe.authorId
  const deletion = useRecipeDeletion(recipe.id)
  const quantities = useQuantitySetting(recipe.id, recipe.baseYield?.count)

  return (
    <>
      {deletion.failure !== undefined && (
        <div className="mb-5.5">
          <DeletionFailureBanner cause={deletion.failure} onRetry={deletion.confirm} />
        </div>
      )}
      {recipe.hiddenOn !== undefined && (
        <div className="mb-5.5">
          <DashedNote icon="eye-off">
            {(isAuthor ? strings.hidden.author : strings.hidden.administrator)(recipe.hiddenOn)}
          </DashedNote>
        </div>
      )}
      <RecipeLayout
        recipe={recipe}
        photoLeading={backButton}
        photoTrailing={
          mayManage && !desktop ? (
            <ManageMenu recipeId={recipe.id} onDelete={deletion.ask} />
          ) : undefined
        }
        underPhoto={
          mayManage && recipe.photos.length === 0 ? (
            <div className="mt-3">
              <LinkButton
                to={paths.editRecipe(recipe.id)}
                variant="secondary"
                icon="camera"
                fullWidth
              >
                {strings.addPhoto}
              </LinkButton>
            </div>
          ) : undefined
        }
        headingActions={
          mayManage && desktop ? (
            <ManageButtons recipeId={recipe.id} onDelete={deletion.ask} />
          ) : undefined
        }
        factor={quantities.factor}
        adjustment={
          <QuantityCard
            key={recipe.id}
            recipeYield={recipe.baseYield}
            setting={quantities.setting}
            restored={quantities.restored}
            onChange={quantities.choose}
          />
        }
        afterIngredients={
          <>
            <CookingEntry recipeId={recipe.id} stepCount={recipe.steps.length} />
            <AddToListPageButton recipe={recipe} />
          </>
        }
      />
      <RecipeDeletionDialogs deletion={deletion} recipeTitle={recipe.title} />
    </>
  )
}
