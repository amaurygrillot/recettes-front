import { useSearchParams } from 'react-router'

/**
 * Changes what a list is narrowed to, kept in the address so that coming back finds it again. A value left out
 * (`undefined`) is the default: the address does not say it. Never a step of the history.
 */
export function useParamChange(): (changes: Record<string, string | undefined>) => void {
  const [, setParams] = useSearchParams()
  return (changes) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [name, value] of Object.entries(changes)) {
          if (value === undefined) next.delete(name)
          else next.set(name, value)
        }
        return next
      },
      { replace: true },
    )
  }
}
