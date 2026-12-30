import type { ReactNode } from 'react'
import { AdminMark } from './AdminMark'

export interface AdminPageProps {
  title: string
  /** At the right of the title on a desktop, under it on a phone. */
  actions?: ReactNode
  children: ReactNode
}

/** A page of the administration: its title, marked « Admin » where the bar of a desktop does not say it. */
export function AdminPage({ title, actions, children }: AdminPageProps) {
  return (
    <main className="flex min-w-0 flex-col gap-4.5 pt-5 desktop:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-title text-auth-state-title">{title}</h1>
        <div className="wide:hidden">
          <AdminMark />
        </div>
        {actions}
      </div>
      {children}
    </main>
  )
}
