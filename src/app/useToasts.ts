import { createContext, use } from 'react'
import type { ToastTone } from '../components/Toast/Toast'

/** A failure that can be tried again: the cause, and what trying again does. */
export interface FailureNotice {
  message: string
  detail?: string | undefined
  retry?: (() => void) | undefined
  /** The button's words when they are not « Réessayer ». */
  retryLabel?: string | undefined
  /** The server asks to wait: the button is off meanwhile, its words counting down. */
  wait?: { seconds: number; label: (remaining: number) => string } | undefined
}

/** A word in a notification that does something: « Annuler » after a removal. */
export interface NoticeAction {
  label: string
  run: () => void
  wait?: FailureNotice['wait']
}

export interface SuccessOptions {
  /** For what can be taken back. */
  action?: NoticeAction | undefined
  /** The message names something of any length: it is shown on two lines at most. */
  brief?: boolean | undefined
  /**
   * What the notification can still take back, done once it goes away by itself, and only then: neither when it was
   * taken back nor when the member leaves. It stays `lastsMs` for that.
   */
  afterwards?: { lastsMs: number; run: () => void } | undefined
  /** Notifications that share it replace one another: only the latest removal can be taken back. */
  replaces?: string | undefined
}

export interface Toasts {
  /**
   * « Profil mis à jour »: gone after a few seconds. With an action, when it can be taken back, it stays for as
   * long as the pointer or the focus is on it.
   */
  success: (message: string, options?: SuccessOptions) => void
  /** « Cette liste n’existe plus. »: neither a success nor a failure of what was asked; gone after a few seconds. */
  info: (message: string) => void
  /**
   * « Enregistrement impossible. »: stays until closed or retried. Answers what takes it away, for a page
   * whose « Réessayer » cannot work once it is left.
   */
  failure: (notice: FailureNotice) => () => void
}

export interface Notice {
  id: number
  tone: ToastTone
  message: string
  detail?: string | undefined
  action?: NoticeAction | undefined
  afterwards?: SuccessOptions['afterwards']
  brief?: boolean | undefined
  replaces?: string | undefined
  /** The member it was said to (`undefined`: nobody was signed in): it goes with them. */
  owner?: string | undefined
}

export const ToastsContext = createContext<Toasts | null>(null)

/** Asks for notifications from the nearest `ToastsProvider`. */
export function useToasts(): Toasts {
  const toasts = use(ToastsContext)
  if (toasts === null) throw new Error('useToasts needs a ToastsProvider above it')
  return toasts
}
