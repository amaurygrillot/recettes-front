import type { Ref } from 'react'
import { Button } from '../../../components/Button/Button'
import { strings } from '../strings'

const { manage } = strings

export interface RemoveButtonProps {
  /** Named with the button, so that each one says which recipe it takes out. */
  recipe: string
  busy: boolean
  onRemove: () => void
  buttonRef?: Ref<HTMLButtonElement> | undefined
}

/** « Retirer », under a card while its list is managed; « Retrait… » until the server has confirmed. */
export function RemoveButton({ recipe, busy, onRemove, buttonRef }: RemoveButtonProps) {
  return (
    // Brought into view, the button keeps clear of the tabs and of the notification above them, at its
    // tallest: a failure on a phone. A screen held sideways has less to spare.
    <div className="*:scroll-mb-80 desktop:*:scroll-mb-52 squat:*:scroll-mb-66">
      <Button
        ref={buttonRef}
        variant="danger-outline"
        size="medium"
        icon="minus"
        fullWidth
        busy={busy}
        aria-label={busy ? manage.removingName(recipe) : manage.removeName(recipe)}
        onClick={onRemove}
      >
        {busy ? manage.removing : manage.remove}
      </Button>
    </div>
  )
}
