import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Icon } from '../Icon/Icon'

export interface EntryRowProps {
  to: LinkProps['to']
  /** Left for the page it opens. */
  state?: unknown
  /** At the left: an avatar, a thumbnail. */
  leading?: ReactNode
  title: string
  /** The quieter line under the title. */
  detail?: string | undefined
  /** Under the lines: a pill. */
  children?: ReactNode
  /** At the right, in the place of the chevron: a number. */
  trailing?: ReactNode
}

/** A line of a list that opens somebody or something, without a frame of its own: a rule separates it from the one above. */
export function EntryRow({ to, state, leading, title, detail, children, trailing }: EntryRowProps) {
  return (
    <Link
      to={to}
      state={state}
      className="flex min-h-18 items-center gap-3 border-t border-paper-300 py-2.5 text-ink-900 hover:bg-butter-100 active:bg-butter-200"
    >
      {leading}
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <span className="text-body font-bold wrap-anywhere">{title}</span>
        {detail !== undefined && <span className="text-detail text-ink-700">{detail}</span>}
        {children}
      </span>
      {trailing ?? <Icon name="chevron-right" size={24} strokeWidth={2.4} />}
    </Link>
  )
}
