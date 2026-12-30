import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { getSession, useSession } from '../api/session'
import type { Session } from '../api/sessionStore'
import { Toast } from '../components/Toast/Toast'
import { strings } from './strings'
import { TimedNotice } from './TimedNotice'
import { ToastsContext, type Notice, type Toasts } from './useToasts'

function memberOf(session: Session): string | undefined {
  return session.status === 'member' ? session.userId : undefined
}

/**
 * The notifications of the app: a stack above the tabs on a phone, at the bottom right of a
 * desktop. A page asks for one with `useToasts`; it never has to place or remove it.
 */
export function ToastsProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<readonly Notice[]>([])
  const lastId = useRef(0)
  const session = useSession()
  const member = memberOf(session)
  // What was said to a member goes with them: a notification can name one of their lists. What is
  // said once they are gone stays (« Ton compte est supprimé », given right after the sign-out).
  const [saidTo, setSaidTo] = useState(member)
  if (saidTo !== member) {
    setSaidTo(member)
    if (saidTo !== undefined)
      setNotices((current) => current.filter((notice) => notice.owner !== saidTo))
  }

  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id))
  }, [])

  const toasts = useMemo<Toasts>(() => {
    function add(notice: Omit<Notice, 'id' | 'owner'>): number {
      lastId.current += 1
      const id = lastId.current
      // Read when it is said, not when the provider last rendered: the session may have just ended.
      const owner = memberOf(getSession())
      setNotices((current) => [
        ...current.filter(
          (other) => notice.replaces === undefined || other.replaces !== notice.replaces,
        ),
        { ...notice, id, owner },
      ])
      return id
    }
    return {
      success: (message, { action, brief, replaces, afterwards } = {}) => {
        add({ tone: 'success', message, action, brief, replaces, afterwards })
      },
      info: (message) => {
        add({ tone: 'info', message })
      },
      failure: ({ message, detail, retry, retryLabel, wait }) => {
        const id = add({
          tone: 'error',
          message,
          detail,
          action:
            retry === undefined
              ? undefined
              : { label: retryLabel ?? strings.retry, run: retry, wait },
        })
        return () => {
          dismiss(id)
        }
      },
    }
  }, [dismiss])

  function toastOf(notice: Notice) {
    return (
      <Toast
        tone={notice.tone}
        message={notice.message}
        detail={notice.detail}
        brief={notice.brief}
        action={
          notice.action === undefined
            ? undefined
            : {
                label: notice.action.label,
                wait: notice.action.wait,
                onAction: () => {
                  dismiss(notice.id)
                  notice.action?.run()
                },
              }
        }
        onClose={() => {
          dismiss(notice.id)
        }}
      />
    )
  }

  return (
    <ToastsContext value={toasts}>
      {children}
      {/* Over the sheets and dialogs (L17). `aria-live="off"` announces nothing of its own: it keeps a
          dialog from hiding the region, and the notices in it, from assistive technology. */}
      <div
        aria-label={strings.notifications}
        role="region"
        aria-live="off"
        data-toasts=""
        className="pointer-events-none fixed inset-x-4 bottom-28 z-60 flex flex-col gap-2 desktop:inset-x-auto desktop:right-8 desktop:bottom-8 desktop:w-105"
      >
        {notices.map((notice) => (
          // Marked itself: its cross takes it off the page before a dialog asks where the press was.
          <div key={notice.id} data-toasts="" className="pointer-events-auto">
            {notice.tone !== 'error' ? (
              <TimedNotice
                holdable={notice.action !== undefined}
                lastsMs={notice.afterwards?.lastsMs}
                onExpire={() => {
                  dismiss(notice.id)
                  notice.afterwards?.run()
                }}
              >
                {toastOf(notice)}
              </TimedNotice>
            ) : (
              toastOf(notice)
            )}
          </div>
        ))}
      </div>
    </ToastsContext>
  )
}
