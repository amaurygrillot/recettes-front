import type { ApiFailure } from '../../../api/failure'
import { useCreateButtonMode } from '../../../app/createButtonMode'
import { failureIllustration } from '../../../app/failureIllustration'
import { paths } from '../../../app/paths'
import { Button } from '../../../components/Button/Button'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { ErrorState } from '../../../components/ErrorState/ErrorState'
import { LinkButton } from '../../../components/LinkButton/LinkButton'
import { Mascot } from '../../../components/Mascot/Mascot'
import { strings } from '../strings'

export interface ListProblemProps {
  failure: ApiFailure
  retry: () => void
}

/** A list that is not there (or is someone else's: the back end answers the same), or cannot be read (L8). */
export function ListProblem({ failure, retry }: ListProblemProps) {
  useCreateButtonMode('hidden')

  if (failure.kind === 'not-found') {
    return (
      <EmptyState
        headingLevel={1}
        illustration={<Mascot mood="lost" size="large" />}
        title={strings.notFound.title}
        description={strings.notFound.description}
      >
        <LinkButton to={paths.myLists} fullWidth>
          {strings.notFound.action}
        </LinkButton>
      </EmptyState>
    )
  }
  const text = failure.kind === 'network' ? strings.failure.network : strings.failure.other
  return (
    <ErrorState
      headingLevel={1}
      size="compact"
      outline="dashed"
      title={text.title}
      description={text.description}
      illustration={failureIllustration(failure, 'large')}
    >
      <Button icon="refresh" fullWidth onClick={retry}>
        {strings.retry}
      </Button>
    </ErrorState>
  )
}
