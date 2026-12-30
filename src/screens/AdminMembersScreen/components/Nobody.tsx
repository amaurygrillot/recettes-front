import type { ReactNode } from 'react'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { Mascot } from '../../../components/Mascot/Mascot'
import { strings } from '../strings'

/** « Personne à ce nom », and what to do about it. */
export function Nobody({
  description = strings.nobody.description,
  children,
}: {
  description?: string
  children: ReactNode
}) {
  return (
    <EmptyState
      bare
      illustration={<Mascot mood="lost" size="xl" />}
      title={strings.nobody.title}
      description={description}
    >
      {children}
    </EmptyState>
  )
}
