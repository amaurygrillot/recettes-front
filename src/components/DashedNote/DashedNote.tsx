import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/iconShapes'

export interface DashedNoteProps {
  icon?: IconName
  children: string
}

/** What was done in the member's absence, or the sentence that stands in the place of a button. */
export function DashedNote({ icon = 'clock', children }: DashedNoteProps) {
  return (
    <p className="flex min-h-14 items-center gap-2.5 rounded-l border-2 border-dashed border-ink-500 bg-paper-50 px-3.5 py-2 text-notice text-ink-900">
      <span className="shrink-0">
        <Icon name={icon} size={24} strokeWidth={2.4} />
      </span>
      <span className="min-w-0">{children}</span>
    </p>
  )
}
