import { useList, type RecipeList } from '../api/lists'
import { listIdOf } from './paths'

/**
 * The list that the search fields of this page search: the list whose page it is, once it is known to be
 * there and to hold recipes. On the page of a list that is gone or empty, and everywhere else, they search
 * the library.
 */
export function useSearchedList(pathname: string): RecipeList | undefined {
  const { data, error } = useList(listIdOf(pathname))
  if (data === undefined || error?.failure.kind === 'not-found') return undefined
  return data.recipeCount > 0 ? data : undefined
}
