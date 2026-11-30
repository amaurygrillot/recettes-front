import { Icon } from '../../../components/Icon/Icon'
import { strings } from '../strings'

/** What to do while a list is managed. */
export function ManageBanner() {
  return (
    <p className="flex items-start gap-2.5 rounded-l border-2 border-ink-900 bg-butter-100 px-3 py-2.5 text-body font-bold text-ink-900">
      <span className="mt-0.5 shrink-0">
        <Icon name="info" size={24} />
      </span>
      {strings.manage.banner}
    </p>
  )
}
