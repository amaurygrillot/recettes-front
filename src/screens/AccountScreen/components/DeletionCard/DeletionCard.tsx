import { AlertDialog } from '../../../../components/AlertDialog/AlertDialog'
import { Button } from '../../../../components/Button/Button'
import { ErrorBanner } from '../../../../components/ErrorBanner/ErrorBanner'
import { PasswordField } from '../../../../components/PasswordField/PasswordField'
import { strings } from '../../strings'
import { useAccountDeletion } from '../../useAccountDeletion'
import { AccountCard } from '../AccountCard/AccountCard'

export interface DeletionCardProps {
  /** On a desktop the button is as wide as its words. */
  wide: boolean
}

const { deletion } = strings

/**
 * « Supprimer mon compte », the last section of the page: what goes, and a brick-outlined button
 * that only asks. The question says it again and wants the current password; « Garder mon compte »
 * comes before the brick « Supprimer définitivement », and nothing is sent without the password.
 */
export function DeletionCard({ wide }: DeletionCardProps) {
  const { open, pending, register, error, failure, ask, cancel, confirm } = useAccountDeletion()

  return (
    <AccountCard id="suppression" title={deletion.title} unsaved={false}>
      <p className="text-body text-ink-800">{deletion.text}</p>
      <div>
        <Button variant="danger-outline" icon="trash" fullWidth={!wide} onClick={ask}>
          {deletion.button}
        </Button>
      </div>
      <AlertDialog
        open={open}
        icon="trash"
        destructive
        title={deletion.dialogTitle}
        description={deletion.dialogText}
      >
        <form onSubmit={(event) => void confirm(event)} noValidate className="flex flex-col gap-3">
          <PasswordField
            label={strings.currentPassword.label}
            autoComplete="current-password"
            // Read-only rather than disabled while it is sent: a refused password can take the focus back.
            readOnly={pending}
            error={error}
            {...register('currentPassword')}
          />
          {failure !== undefined && <ErrorBanner message={failure} />}
          <Button
            type="button"
            variant="secondary"
            size="medium"
            fullWidth
            disabled={pending}
            onClick={cancel}
          >
            {deletion.cancel}
          </Button>
          <Button type="submit" variant="danger" size="medium" fullWidth busy={pending}>
            {pending ? deletion.confirming : deletion.confirm}
          </Button>
        </form>
      </AlertDialog>
    </AccountCard>
  )
}
