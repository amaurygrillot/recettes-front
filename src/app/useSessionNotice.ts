import { createContext, useContext, useEffect } from 'react'

/** What a screen tells the session dialog about itself, so that the dialog can say what is kept (L17). */
export type SessionNoticeKey =
  | 'list-form'
  | 'list-photo-lost'
  | 'list-photo-created'
  | 'list-photo-upload'
  | 'list-photo-removal'
  | 'lists'
  | 'add-to-list'
  | 'account-deletion'

export interface SessionNoticeSetter {
  notice: SessionNoticeKey | undefined
  setNotice: (notice: SessionNoticeKey | undefined) => void
}

export const SessionNoticeContext = createContext<SessionNoticeSetter>({
  notice: undefined,
  setNotice: () => undefined,
})

/**
 * Says what this screen keeps while it is mounted (`undefined`: nothing special, the dialog's plain text).
 * The dialog shows the text of the latest notice; leaving the screen takes it away.
 */
export function useSessionNotice(notice: SessionNoticeKey | undefined): void {
  const { setNotice } = useContext(SessionNoticeContext)
  useEffect(() => {
    if (notice === undefined) return undefined
    setNotice(notice)
    return () => {
      setNotice(undefined)
    }
  }, [notice, setNotice])
}
