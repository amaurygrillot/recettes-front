import { useMemo, useState, type ReactNode } from 'react'
import { SessionNoticeContext, type SessionNoticeKey } from './useSessionNotice'

/** Holds what the screen on display says to the session dialog. */
export function SessionNoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<SessionNoticeKey | undefined>(undefined)
  const value = useMemo(() => ({ notice, setNotice }), [notice])
  return <SessionNoticeContext value={value}>{children}</SessionNoticeContext>
}
