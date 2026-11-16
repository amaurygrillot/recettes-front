import { AlertDialog } from '../AlertDialog/AlertDialog'
import { Button } from '../Button/Button'
import { strings } from './strings'

export interface DeleteListDialogProps {
  open: boolean
  /** Named in the title, whole (it is what is being deleted), so nobody deletes the wrong list. */
  listName: string
  /** The request is on its way: the answer cannot change any more. */
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}

/**
 * Asks once before a list goes for good (its recipes stay in the library). « Annuler » comes first and
 * takes the focus; « Supprimer la liste » is the brick button that only a confirmation uses.
 */
export function DeleteListDialog({
  open,
  listName,
  busy,
  onCancel,
  onConfirm,
}: DeleteListDialogProps) {
  return (
    <AlertDialog
      open={open}
      icon="trash"
      title={strings.title(listName)}
      description={strings.description}
    >
      <Button variant="secondary" fullWidth disabled={busy} onClick={onCancel}>
        {strings.cancel}
      </Button>
      <Button variant="danger" fullWidth busy={busy} onClick={onConfirm}>
        {busy ? strings.confirming : strings.confirm}
      </Button>
    </AlertDialog>
  )
}
