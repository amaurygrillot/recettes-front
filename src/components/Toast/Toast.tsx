import { classNames } from '../../lib/classNames'
import { Icon } from '../Icon/Icon'
import { strings } from './strings'

export type ToastTone = 'success' | 'error'

export interface ToastProps {
  tone: ToastTone
  /** What happened, in a few words: « Profil mis à jour », « Enregistrement impossible. » */
  message: string
  /** Why, when it failed: a second, quieter line. */
  detail?: string | undefined
  /** An action in yellow, typically « Réessayer ». */
  action?: { label: string; onAction: () => void } | undefined
  /** A success that names something of any length (a list): two lines at most, « … » after them. */
  brief?: boolean | undefined
  onClose: () => void
}

/**
 * A notification on ink: a ticked green dot for what worked (announced politely, it goes away by
 * itself), and for what failed an alert with a brick dot, its whole message, its
 * action on a line of its own and a cross (announced at once, it stays until it is dealt with: nothing
 * typed is ever lost behind it). A success that can be taken back has its action as its only button (L7),
 * and gives up its dot under 360 px: the message needs the room.
 */
export function Toast({ tone, message, detail, action, brief = false, onClose }: ToastProps) {
  const failed = tone === 'error'
  const undoable = !failed && action !== undefined
  const actionButton = action && (
    <button
      type="button"
      onClick={action.onAction}
      className="min-h-14 shrink-0 cursor-pointer rounded-m px-3.5 text-body font-bold text-butter-300 underline decoration-2 underline-offset-4 focus-visible:outline-butter-300 enabled:hover:bg-ink-800"
    >
      {action.label}
    </button>
  )

  return (
    <div
      role={failed ? 'alert' : 'status'}
      className={classNames(
        'flex flex-col rounded-l border-2 border-ink-900 bg-ink-900 pr-2 pl-3 text-paper-50 shadow-sheet',
        failed ? 'pt-2.5 pb-1' : 'py-3',
      )}
    >
      <div className={classNames('flex gap-3', failed ? 'items-start' : 'items-center')}>
        <span
          aria-hidden="true"
          className={classNames(
            'shrink-0 place-items-center rounded-full',
            undoable ? 'hidden phone:grid' : 'grid',
            'size-9',
            failed ? 'bg-brick-bg text-brick' : 'bg-herb-bg text-herb',
          )}
        >
          <Icon name={failed ? 'warning' : 'check'} size={failed ? 20 : 18} strokeWidth={3} />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={classNames(
              'text-body font-bold break-words',
              failed && 'leading-6',
              brief && 'line-clamp-2',
            )}
          >
            {message}
          </p>
          {detail && <p className="text-detail text-paper-300">{detail}</p>}
        </div>
        {!failed && actionButton}
        {!undoable && (
          <button
            type="button"
            aria-label={strings.close}
            onClick={onClose}
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-m text-paper-50 focus-visible:outline-butter-300 enabled:hover:bg-ink-800"
          >
            <Icon name="close" size={22} strokeWidth={2.4} />
          </button>
        )}
      </div>
      {failed && actionButton && <div className="flex justify-end">{actionButton}</div>}
    </div>
  )
}
