import { useEffect, useState } from 'react'

const secondsUntil = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000))

/**
 * A countdown in whole seconds: `start()` sets it to `seconds`, or to the wait it is given, then it goes
 * down to 0 and stays there. Idle (0) until started. It follows the clock, not its own ticks: a tab that slept
 * wakes up with the time that is really left.
 */
export function useCountdown(seconds = 0): {
  remaining: number
  start: (from?: number) => void
} {
  const [deadline, setDeadline] = useState<number>()
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (deadline === undefined) return undefined
    const update = () => {
      const left = secondsUntil(deadline)
      setRemaining(left)
      if (left === 0) setDeadline(undefined)
    }
    const ticking = setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(ticking)
      document.removeEventListener('visibilitychange', update)
    }
  }, [deadline])

  return {
    remaining,
    start: (from = seconds) => {
      setRemaining(from)
      setDeadline(from > 0 ? Date.now() + from * 1000 : undefined)
    },
  }
}
