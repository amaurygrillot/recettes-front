import { Icon } from '../Icon/Icon'

/** A sentence that stands in the place of a button, or tells what happened while the member was away. */
export function DashedNote({ children }: { children: string }) {
  return (
    <p className="flex min-h-14 items-center gap-2.5 rounded-l border-2 border-dashed border-ink-500 bg-paper-50 px-3.5 py-2 text-notice text-ink-900">
      <span className="shrink-0">
        <Icon name="clock" size={24} strokeWidth={2.4} />
      </span>
      <span className="min-w-0">{children}</span>
    </p>
  )
}
