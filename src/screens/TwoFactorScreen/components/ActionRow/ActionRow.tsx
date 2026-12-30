import { Icon } from '../../../../components/Icon/Icon'
import type { IconName } from '../../../../components/Icon/iconShapes'

export interface ActionRowProps {
  icon: IconName
  label: string
  hint: string
  onClick: () => void
}

/** A 64 px row that starts something: an icon, what it does, what to expect, a chevron. */
export function ActionRow({ icon, label, hint, onClick }: ActionRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-l border-2 border-ink-900 bg-paper-50 px-3.5 py-2 text-left text-ink-900 hover:bg-butter-100 focus-visible:outline-offset-3 active:bg-butter-200"
    >
      <Icon name={icon} size={24} strokeWidth={2.4} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body leading-6 font-bold">{label}</span>{' '}
        <span className="text-detail text-ink-700">{hint}</span>
      </span>
      <Icon name="chevron-right" size={24} strokeWidth={2.4} />
    </button>
  )
}
