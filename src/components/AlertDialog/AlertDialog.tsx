import { AlertDialog as Primitive } from 'radix-ui'
import type { ReactNode } from 'react'
import { classNames } from '../../lib/classNames'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/iconShapes'

/** What sits above the title: a round butter badge with an icon, or (a moment that is hers) the Mascot. */
type Emblem =
  { icon: IconName; illustration?: undefined } | { illustration: ReactNode; icon?: undefined }

export type AlertDialogProps = Emblem & {
  open: boolean
  /** What happened, in a few words: « Ta session a expiré. » */
  title: string
  /** Why, and what happens next. */
  description: string
  /**
   * The Buttons that answer it. The first one takes the focus when the dialog opens, so the safe
   * answer comes first; a dialog that asks for a field first (a password) gives the focus to it.
   */
  children: ReactNode
  /** What gets the focus back when the dialog closes: the button that asked for it (the dialog has no trigger of its own). */
  returnFocusTo?: HTMLElement | null | undefined
  /** It confirms that something goes for good: the badge is brick, as the lists draw it. */
  destructive?: boolean
}

function EmblemView({ icon, illustration, destructive }: Emblem & { destructive: boolean }) {
  if (icon === undefined) return <div className="flex justify-center">{illustration}</div>
  return (
    <div
      className={classNames(
        'grid size-14 shrink-0 place-items-center self-center rounded-full border-3',
        destructive
          ? 'border-brick bg-brick-bg text-brick'
          : 'border-ink-900 bg-butter-200 text-ink-900',
      )}
    >
      <Icon name={icon} size={28} strokeWidth={2.4} />
    </div>
  )
}

/**
 * A dialog the user must answer: no close cross, and neither a click beside it nor Escape closes
 * it (`open` is the caller's alone). Announced as an alert dialog, focus kept inside.
 */
export function AlertDialog({
  open,
  title,
  description,
  children,
  returnFocusTo,
  destructive = false,
  ...emblem
}: AlertDialogProps) {
  return (
    <Primitive.Root open={open}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink-900/58 p-5">
          <Primitive.Content
            onCloseAutoFocus={(event) => {
              if (returnFocusTo === undefined || returnFocusTo === null) return
              event.preventDefault()
              returnFocusTo.focus()
            }}
            onOpenAutoFocus={(event) => {
              // Radix would focus a « Cancel » part, which a dialog with a single answer does not have.
              // A field comes first in document order, before its own show / hide button.
              event.preventDefault()
              if (event.currentTarget instanceof HTMLElement) {
                event.currentTarget.querySelector<HTMLElement>('input, button, a[href]')?.focus()
              }
            }}
            className="flex w-full max-w-reading flex-col gap-3.5 rounded-xl border-2 border-ink-900 bg-paper-50 px-5 pt-6 pb-5 shadow-sheet"
          >
            <EmblemView {...emblem} destructive={destructive} />
            <Primitive.Title className="text-center font-title text-dialog-title text-ink-900">
              {title}
            </Primitive.Title>
            <Primitive.Description className="text-center text-body text-ink-800">
              {description}
            </Primitive.Description>
            <div className="mt-1 flex flex-col gap-3">{children}</div>
          </Primitive.Content>
        </Primitive.Overlay>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
