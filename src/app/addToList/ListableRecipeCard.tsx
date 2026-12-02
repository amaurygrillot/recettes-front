import { AddToListButton } from '../../components/AddToListButton/AddToListButton'
import { RecipeCard, type RecipeCardModel } from '../../components/RecipeCard/RecipeCard'
import { useAddToList } from './useAddToList'

/** A recipe card with its « Ajouter à une liste » button, as every page of cards shows it (L23). */
export function ListableRecipeCard({ recipe }: { recipe: RecipeCardModel }) {
  const addToList = useAddToList()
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
