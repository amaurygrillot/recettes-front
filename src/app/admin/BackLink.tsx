import { useLocation } from 'react-router'
import { LinkButton } from '../../components/LinkButton/LinkButton'

/** What a list leaves in the link to one of its lines: how it was narrowed, to come back to the same. */
export interface ListReturn {
  search: string
}

function searchOf(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('search' in state)) return ''
  return typeof state.search === 'string' ? state.search : ''
}

/** « ‹ Membres »: always to that list, wherever this page was opened from. */
export function BackLink({ to, children }: { to: string; children: string }) {
  const state: unknown = useLocation().state
  return (
    <div className="-ml-3">
      <LinkButton to={`${to}${searchOf(state)}`} variant="quiet" size="medium" icon="chevron-left">
        {children}
      </LinkButton>
    </div>
  )
}
