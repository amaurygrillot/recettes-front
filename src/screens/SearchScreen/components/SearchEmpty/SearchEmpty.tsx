import { paths } from '../../../../app/paths'
import { isNarrowed, type SearchCriteria } from '../../../../app/searchCriteria'
import { Button } from '../../../../components/Button/Button'
import { EmptyState } from '../../../../components/EmptyState/EmptyState'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { Mascot } from '../../../../components/Mascot/Mascot'
import { strings } from '../../strings'
import type { PageScope } from '../../useSearchPage'

const { states } = strings

export interface SearchEmptyProps {
  criteria: SearchCriteria
  scope: PageScope
  /** A filter is in force, so « Effacer les filtres » means something. */
  hasFilters: boolean
  onClearFilters: () => void
}

/** Nothing found: a member who has written nothing yet is invited to, a search that found nothing to widen. */
export function SearchEmpty({ criteria, scope, hasFilters, onClearFilters }: SearchEmptyProps) {
  // Everybody's recipes are never listed without a criterion, so only the member's own can be empty of them.
  if (scope.kind === 'mine' && !isNarrowed(criteria)) {
    return (
      <EmptyState
        illustration={<Mascot mood="happy" size="xl" />}
        title={states.emptyMine.title}
        description={states.emptyMine.description}
        size="compact"
      >
        <LinkButton to={paths.newRecipe} icon="plus" fullWidth>
          {states.emptyMine.create}
        </LinkButton>
      </EmptyState>
    )
  }

  const query = criteria.query.trim()
  return (
    <EmptyState
      illustration={<Mascot mood="lost" size="xl" />}
      title={states.emptySearch.title}
      description={
        query === ''
          ? states.emptySearch.descriptionFilters
          : states.emptySearch.descriptionFor(query, hasFilters)
      }
      size="compact"
    >
      {hasFilters && (
        <Button variant="secondary" fullWidth onClick={onClearFilters}>
          {states.emptySearch.clearFilters}
        </Button>
      )}
    </EmptyState>
  )
}
