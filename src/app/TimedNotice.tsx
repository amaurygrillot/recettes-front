import { useEffect, useRef, useState, type ReactNode } from 'react'

/** How long a notification of success stays: long enough to read, short enough not to be in the way. */
const SUCCESS_DURATION_MS = 4000

export interface TimedNoticeProps {
  /** It may be held on the screen: while the pointer is on it or one of its buttons has the focus. */
  holdable: boolean
  /** How long it stays, when it is not the four seconds of a success. */
  lastsMs?: number | undefined
  onExpire: () => void
  children: ReactNode
}

/**
 * A notification that goes away by itself. One that can be taken back (« Annuler ») waits for as long as it
 * is being reached for, and then stays its time again.
 */
export function TimedNotice({
  holdable,
  lastsMs = SUCCESS_DURATION_MS,
  onExpire,
  children,
}: TimedNoticeProps) {
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const held = holdable && (pointed || focused)
  const expire = useRef(onExpire)

  useEffect(() => {
    expire.current = onExpire
  })

  useEffect(() => {
    if (held) return undefined
    const timer = setTimeout(() => {
      expire.current()
    }, lastsMs)
    return () => {
      clearTimeout(timer)
    }
  }, [held, lastsMs])

  return (
    // The handlers watch what is inside: the element itself is nothing.
    <div
      role="presentation"
      onPointerEnter={() => {
        setPointed(true)
      }}
      onPointerLeave={() => {
        setPointed(false)
      }}
      onFocus={() => {
        setFocused(true)
      }}
      onBlur={(event) => {
        // The focus going from one of its buttons to the other has not left it.
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      {children}
    </div>
  )
}
