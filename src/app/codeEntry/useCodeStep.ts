import { useState } from 'react'
import type { ApiFailure } from '../../api/failure'
import { isCodeRefused } from './useCodeEntry'

/** Told by the code sheet: the code is wrong, or too many were. */
function isAboutTheCode(failure: ApiFailure): boolean {
  return isCodeRefused(failure) || failure.kind === 'rate-limited'
}

/**
 * An action the server may want a code for. It is sent without one first: the server knows whether this account
 * needs it (it depends on its options and on whose recipe it is), so the app never guesses.
 */
export function useCodeStep() {
  const [asking, setAsking] = useState(false)

  return {
    /** The code sheet is on the screen. */
    asking,
    close: () => {
      setAsking(false)
    },
    /**
     * Whether a refusal is the code step's to tell: a code is wanted, or the one just typed (`refuse` comes with
     * it) was not accepted. Any other one closes the sheet and is the caller's.
     */
    takes: (failure: ApiFailure, refuse?: (failure: ApiFailure) => void): boolean => {
      if (failure.kind === 'forbidden' && failure.reason === 'two-factor-code-required') {
        setAsking(true)
        return true
      }
      if (refuse !== undefined && isAboutTheCode(failure)) {
        refuse(failure)
        return true
      }
      setAsking(false)
      return false
    },
  }
}
