import { useEffect, useRef, type RefObject } from 'react'

/**
 * Puts the focus on an element when it appears: a screen that replaces a form (a confirmation, a
 * result) starts from its title, instead of leaving the focus on a control that is gone. The
 * element needs `tabIndex={-1}` to take the focus. With `enabled` false the ref is only that, for
 * a screen that starts from its title only when it was told to.
 */
export function useFocusOnMount<T extends HTMLElement>(enabled = true): RefObject<T | null> {
  const ref = useRef<T>(null)
  const wanted = useRef(enabled)

  useEffect(() => {
    if (wanted.current) ref.current?.focus()
  }, [])

  return ref
}
