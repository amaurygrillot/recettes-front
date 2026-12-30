import { Icon } from '../Icon/Icon'
import { strings } from './strings'

/**
 * The place, in a list, of a recipe an administrator hid: neither its title, its author nor its photo, and nothing
 * to open. The list does not get shorter by itself.
 */
export function UnavailableRecipe() {
  return (
    <div className="flex items-center gap-3.5 rounded-xl border-2 border-dashed border-ink-500 bg-paper-200 px-4.5 py-4 text-ink-800">
      <span className="shrink-0">
        <Icon name="eye-off" size={32} strokeWidth={2.2} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h3 className="text-label font-bold">{strings.title}</h3>
        <p className="text-detail">{strings.text}</p>
      </div>
    </div>
  )
}
