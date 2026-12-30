import { useId, type ReactNode } from 'react'

/** A titled block of a page of the administration: « Actions », « Droits ». */
export function AdminCard({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-frame border-2 border-ink-900 bg-paper-50 p-4 desktop:p-5"
    >
      <h2 id={titleId} className="font-title text-dialog-title">
        {title}
      </h2>
      {children}
    </section>
  )
}
