import type { ReactNode } from 'react'
import { classNames } from '../../lib/classNames'

export interface DataColumn {
  label: string
  /** Said, not shown: the ticks, the buttons whose drawing is enough. */
  hidden?: boolean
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
              <th key={column.label} scope="col" className="h-13 px-3 font-bold">
                {column.hidden === true ? (
                  <span className="sr-only">{column.label}</span>
                ) : (
                  column.label
                )}
              </th>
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
        'border-t border-paper-300 first:border-t-0',
        selected && 'bg-butter-100',
      )}
    >
      {children}
    </tr>
  )
}

export function DataCell({ children }: { children: ReactNode }) {
  return <td className="h-16 px-3 py-2">{children}</td>
}
