import { RecipeSearch } from './RecipeSearch'
import type { PageScope } from './useSearchPage'

const EVERYBODY: PageScope = { kind: 'all' }

/** `/rechercher`: search through everybody's recipes. */
export function SearchScreen() {
  return <RecipeSearch scope={EVERYBODY} />
}
