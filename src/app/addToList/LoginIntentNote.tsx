import { useRecipe } from '../../api/recipes'
import { InfoNote } from '../../components/InfoNote/InfoNote'
import { intentOf } from './intent'
import { strings } from './strings'

/**
 * On the login page reached from « Ajouter à une liste »: why one is there (L17). Nothing when the page
 * to come back to names no recipe, or when its title cannot be read.
 */
export function LoginIntentNote({ returnPath }: { returnPath: string }) {
  const { recipeId } = intentOf(returnPath)
  const recipe = useRecipe(recipeId ?? '', recipeId !== undefined)
  const title = recipeId === undefined ? undefined : recipe.data?.title
  if (title === undefined) return null
  return <InfoNote>{strings.loginContext(title)}</InfoNote>
}
