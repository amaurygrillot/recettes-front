import { AddToListButton } from '../../components/AddToListButton/AddToListButton'
import { RecipeCard } from '../../components/RecipeCard/RecipeCard'
import { UnavailableRecipe } from '../../components/UnavailableRecipe/UnavailableRecipe'
import { isUnavailable, type RecipeEntry } from '../recipeCards'
import { useAddToList } from './useAddToList'

/**
 * A recipe card with its « Ajouter à une liste » button, as every page of cards shows it (L23); the place of a recipe
 * that is hidden has neither.
 */
export function ListableRecipeCard({ recipe }: { recipe: RecipeEntry }) {
  const addToList = useAddToList()
  if (isUnavailable(recipe)) return <UnavailableRecipe />
  return (
    <RecipeCard
      recipe={recipe}
      corner={
        <AddToListButton
          recipeId={recipe.id}
          recipeTitle={recipe.title}
          onPress={(button) => {
            addToList(recipe, button)
          }}
        />
      }
    />
  )
}
