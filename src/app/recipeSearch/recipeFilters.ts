import type { RecipeSearchFilters } from '../../api/recipes'
import type { SearchCriteria, SortKey } from '../searchCriteria'

/** Whose recipes are listed: everybody's, one member's (« Mes recettes ») or those of one of their lists. */
export type SearchScope =
  { kind: 'all' } | { kind: 'mine'; authorId: string } | { kind: 'list'; listId: string }

const SORTS: Record<SortKey, Pick<RecipeSearchFilters, 'sortBy' | 'direction'>> = {
  recent: { sortBy: 'CREATED_AT', direction: 'DESC' },
  modified: { sortBy: 'UPDATED_AT', direction: 'DESC' },
  'title-asc': { sortBy: 'TITLE', direction: 'ASC' },
  'title-desc': { sortBy: 'TITLE', direction: 'DESC' },
  'added-recent': { sortBy: 'ADDED_AT', direction: 'DESC' },
  'added-first': { sortBy: 'ADDED_AT', direction: 'ASC' },
}

/**
 * What to ask the API for. In « Mes recettes » the author is the member, by id, and the author
 * text is ignored: the field is not offered there, and a link that carries one must not widen the list.
 * The list of a list's page is not among these filters: the hook that reads its content adds it.
 */
export function toRecipeFilters(criteria: SearchCriteria, scope: SearchScope): RecipeSearchFilters {
  const title = criteria.query.trim()
  const author = criteria.author.trim()
  return {
    ...SORTS[criteria.sort],
    ...(title !== '' && { title }),
    // Without `includeSubcategories` the API takes the recipes filed beneath the category too.
    ...(criteria.categoryId !== undefined && { categoryId: criteria.categoryId }),
    // The API keeps the recipes that carry every one of the tags and use every one of the ingredients.
    ...(criteria.tagIds.length > 0 && { tagIds: [...criteria.tagIds] }),
    ...(criteria.ingredientIds.length > 0 && { ingredientIds: [...criteria.ingredientIds] }),
    ...(scope.kind === 'mine' && { authorId: scope.authorId }),
    ...(scope.kind !== 'mine' && author !== '' && { authorName: author }),
  }
}
