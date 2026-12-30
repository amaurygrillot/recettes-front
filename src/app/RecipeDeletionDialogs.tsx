import { DeleteRecipeDialog } from '../components/DeleteRecipeDialog/DeleteRecipeDialog'
import { CodeSheet } from './codeEntry/CodeSheet'
import { strings } from './strings'
import type { RecipeDeletion } from './useRecipeDeletion'

export interface RecipeDeletionDialogsProps {
  deletion: RecipeDeletion
  recipeTitle: string
}

/** What deleting a recipe asks: whether to, then, of an administrator and only if the server wants it, a code. */
export function RecipeDeletionDialogs({ deletion, recipeTitle }: RecipeDeletionDialogsProps) {
  return (
    <>
      <DeleteRecipeDialog
        open={deletion.dialogOpen}
        recipeTitle={recipeTitle}
        busy={deletion.pending}
        onCancel={deletion.cancel}
        onConfirm={deletion.confirm}
      />
      <CodeSheet
        open={deletion.code.asking}
        {...strings.recipeCode.deletion}
        variant="danger"
        pending={deletion.pending}
        onSubmit={deletion.code.confirm}
        onClose={deletion.code.cancel}
      />
    </>
  )
}
