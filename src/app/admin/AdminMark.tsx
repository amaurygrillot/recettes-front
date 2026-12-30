import { strings } from './strings'

/** « Admin », on butter: says that this page is not the site everybody sees. */
export function AdminMark() {
  return (
    <span className="inline-flex min-h-8 shrink-0 items-center rounded-pill border-2 border-ink-900 bg-butter-200 px-3 text-detail font-bold">
      {strings.mark}
    </span>
  )
}
