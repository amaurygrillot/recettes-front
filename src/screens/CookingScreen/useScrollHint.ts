import { useState } from 'react'

const KEY = 'recettes.cooking-scroll-hint'

function alreadySeen(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== null
  } catch {
    // Without storage the hint cannot be remembered: it is not shown at all rather than every time.
    return true
  }
}

function remember(): void {
  try {
    window.localStorage.setItem(KEY, '1')
  } catch {
    // Nothing to do: it is simply shown again next time.
  }
}

/** « Fais défiler pour voir la suite »: told until the first scroll on this device, then never again. */
export function useScrollHint(): { visible: boolean; dismiss: () => void } {
  const [visible, setVisible] = useState(() => !alreadySeen())

  function dismiss(): void {
    if (!visible) return
    remember()
    setVisible(false)
  }

  return { visible, dismiss }
}
