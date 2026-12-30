import type { ReactNode } from 'react'
import { AdviceNote } from '../../components/AdviceNote/AdviceNote'
import { PhotoSlider } from '../../components/PhotoSlider/PhotoSlider'
import type { RecipeView } from '../recipeView'
import { IngredientsSection } from './IngredientsSection'
import { RecipeHeading } from './RecipeHeading'
import { StepsSection } from './StepsSection'
import { strings } from './strings'

export interface RecipeLayoutProps {
  recipe: RecipeView
  /** Over the left and the right corners of the photo. */
  photoLeading?: ReactNode
  photoTrailing?: ReactNode
  underPhoto?: ReactNode
  /** Under the byline. */
  headingActions?: ReactNode
  /** What the amounts are multiplied by, and the setting that says so. */
  factor?: number
  adjustment?: ReactNode
  afterIngredients?: ReactNode
}

/** A recipe laid out for reading: on the site, and as an administrator reads it. What can be done with it is given. */
export function RecipeLayout({
  recipe,
  photoLeading,
  photoTrailing,
  underPhoto,
  headingActions,
  factor = 1,
  adjustment,
  afterIngredients,
}: RecipeLayoutProps) {
  return (
    <div className="flex flex-col gap-5.5 desktop:gap-9">
      <div className="grid gap-5.5 desktop:grid-cols-12 desktop:gap-x-6">
        <div className="desktop:col-span-7">
          <PhotoSlider
            photos={recipe.photos}
            label={strings.gallery}
            leading={photoLeading}
            trailing={photoTrailing}
          />
          {underPhoto}
        </div>
        <div className="desktop:col-span-5">
          <RecipeHeading recipe={recipe} actions={headingActions} />
        </div>
      </div>
      <div className="grid gap-5.5 desktop:grid-cols-12 desktop:gap-x-6">
        <div className="flex flex-col gap-4.5 desktop:sticky desktop:top-6 desktop:col-span-5 desktop:self-start">
          {recipe.ingredientGroups.length > 0 && (
            <IngredientsSection
              groups={recipe.ingredientGroups}
              factor={factor}
              adjustment={adjustment}
            />
          )}
          {afterIngredients}
        </div>
        <div className="max-w-reading desktop:col-span-7">
          <StepsSection steps={recipe.steps} />
          {recipe.advice !== undefined && (
            <div className="mt-5.5">
              <AdviceNote
                html={recipe.advice}
                title={strings.advice.title}
                label={strings.advice.label}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
