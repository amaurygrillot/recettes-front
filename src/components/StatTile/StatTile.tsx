import type { ReactNode } from 'react'

export interface StatTileProps {
  label: string
  /** « 1 240 », « 5e ». */
  value: ReactNode
  /** Under it: how it moved, or what it is out of. */
  children?: ReactNode
}

/** One number that matters, inside a `<dl>`. */
export function StatTile({ label, value, children }: StatTileProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-l border-2 border-ink-900 bg-paper-50 px-3.5 py-3">
      <dt className="text-body">{label}</dt>
      <dd className="font-title text-page-title-lg">{value}</dd>
      {children !== undefined && <dd className="text-detail text-ink-700">{children}</dd>}
    </div>
  )
}
