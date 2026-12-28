import { AlertDialog } from '../../../../components/AlertDialog/AlertDialog'
import { Button } from '../../../../components/Button/Button'
import { strings } from '../../strings'

export interface LogoutDialogProps {
  open: boolean
  /** `device`: this device only, nothing is asked of the server. `everywhere`: every device, this one included. */
  scope?: 'device' | 'everywhere'
  /** The server is ending the sessions. */
  pending?: boolean
  onStay: () => void
  onConfirm: () => void
}

const TEXTS = { device: strings.logout, everywhere: strings.everywhere }

/**
 * Asks before signing out, here or everywhere. Signing out destroys nothing, so the badge is butter,
 * not brick, and the safe answer, « Rester connecté », is the primary button and takes the focus.
 */
export function LogoutDialog({
  open,
  scope = 'device',
  pending = false,
  onStay,
  onConfirm,
}: LogoutDialogProps) {
  const texts = TEXTS[scope]
  return (
    <AlertDialog open={open} icon="log-out" title={texts.title} description={texts.description}>
      <Button fullWidth onClick={onStay}>
        {texts.stay}
      </Button>
      <Button variant="secondary" fullWidth busy={pending} onClick={onConfirm}>
        {texts.confirm}
      </Button>
    </AlertDialog>
  )
}
