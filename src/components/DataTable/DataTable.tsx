import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { classNames } from '../../lib/classNames'
import { Icon } from '../Icon/Icon'

export interface DataColumn {
  label: string
  /** Said, not shown: the ticks, the buttons whose drawing is enough. */
  hidden?: boolean
  /** The column orders the table: which way now, if it does, and what a press on its header asks for. */
  sort?: { direction: 'ASC' | 'DESC' | undefined; onSort: () => void }
}

const ARIA_SORT = { ASC: 'ascending', DESC: 'descending' } as const

function ColumnHeader({ column: { label, hidden = false, sort } }: { column: DataColumn }) {
  if (sort === undefined) {
    return (
      <th scope="col" className="h-13 px-3 font-bold">
        {hidden ? <span className="sr-only">{label}</span> : label}
      </th>
    )
  }
  const { direction, onSort } = sort
  return (
    <th scope="col" className="font-bold" aria-sort={direction && ARIA_SORT[direction]}>
      <button
        type="button"
        onClick={onSort}
        className="flex h-13 w-full cursor-pointer items-center gap-1 px-3 text-left hover:text-ink-900 focus-visible:-outline-offset-4"
      >
        {label}
        {direction && (
          <span className={direction === 'ASC' ? 'rotate-180' : undefined}>
            <Icon name="chevron-down" size={18} strokeWidth={2.8} />
          </span>
        )}
      </button>
    </th>
  )
}

export interface DataTableProps {
  /** The accessible name of the table. */
  label: string
  columns: readonly DataColumn[]
  /** `DataRow` elements. */
  children: ReactNode
}

/** Many lines of the same things, on a desktop only: a phone shows them as cards or rows. */
export function DataTable({ label, columns, children }: DataTableProps) {
  return (
    <div className="overflow-x-auto rounded-l border-2 border-ink-900 bg-paper-50">
      <table aria-label={label} className="w-full border-collapse text-left text-body">
        <thead className="border-b-2 border-ink-900 bg-paper-200 text-detail text-ink-700">
          <tr>
            {columns.map((column) => (
              <ColumnHeader key={column.label} column={column} />
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function DataRow({
  selected = false,
  children,
}: {
  selected?: boolean
  children: ReactNode
}) {
  return (
    <tr
      className={classNames(
        'relative border-t border-paper-300 first:border-t-0',
        selected && 'bg-butter-100',
      )}
    >
      {children}
    </tr>
  )
}

/** The name in a row that opens something: the whole row can be pressed, and one link is announced. */
export function RowLink({
  children,
  ...link
}: Pick<LinkProps, 'to' | 'children'> & { state?: unknown }) {
  return (
    <Link
      {...link}
      className="font-bold wrap-anywhere text-ink-900 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ink-900"
    >
      {children}
    </Link>
  )
}

/** The chevron at the end of such a row. */
export function RowChevron() {
  return (
    <DataCell>
      <Icon name="chevron-right" size={24} strokeWidth={2.4} />
    </DataCell>
  )
}

export interface DataCellProps {
  /** How many columns it takes: what replaces a line in place (a form) takes them all. */
  columns?: number
  children: ReactNode
}

export function DataCell({ columns = 1, children }: DataCellProps) {
  return (
    <td colSpan={columns} className="h-16 px-3 py-2">
      {children}
    </td>
  )
}
