import { useEffect, useState } from 'react'

/** An authenticator application gives a new code every 30 seconds, counted from the hour (RFC 6238). */
export const CODE_PERIOD_SECONDS = 30

function secondsLeft(): number {
  return CODE_PERIOD_SECONDS - (Math.floor(Date.now() / 1000) % CODE_PERIOD_SECONDS)
}

/** The seconds before the application shows its next code, by this device's clock. */
export function useCodePeriod(): number {
  const [left, setLeft] = useState(secondsLeft)

  useEffect(() => {
    const tick = setInterval(() => {
      setLeft(secondsLeft())
    }, 1000)
    return () => {
      clearInterval(tick)
    }
  }, [])

  return left
}
