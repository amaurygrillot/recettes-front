import { paths } from '../../../app/paths'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { LinkButton } from '../../../components/LinkButton/LinkButton'
import { Mascot } from '../../../components/Mascot/Mascot'
import { strings } from '../strings'

/** A list without recipes: nothing to search or sort, and the way to the recipes. */
export function EmptyList() {
  return (
    <EmptyState
      size="compact"
      illustration={<Mascot mood="happy" size="large" />}
      title={strings.empty.title}
      description={strings.empty.description}
    >
      <LinkButton to={paths.home} fullWidth>
        {strings.empty.action}
      </LinkButton>
    </EmptyState>
  )
}
