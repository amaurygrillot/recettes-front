import { Button } from '../../components/Button/Button'
import { strings } from './strings'
import { useAddToList } from './useAddToList'

/** « Ajouter à une liste » on a recipe's page, for everybody (L13): secondary, cooking stays the primary. */
export function AddToListPageButton({ recipe }: { recipe: { id: string; title: string } }) {
  const addToList = useAddToList()
  return (
    <Button
      variant="secondary"
      icon="list-bullet"
      fullWidth
      data-add-to-list={recipe.id}
      onClick={(event) => {
        addToList(recipe, event.currentTarget)
      }}
    >
      {strings.action}
    </Button>
  )
}
