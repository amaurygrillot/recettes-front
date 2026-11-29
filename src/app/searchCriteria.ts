/**
 * The order a search is shown in. The URL spells them in French; the API asks in `sortBy` and `direction`.
 * The two « added » orders follow when a recipe was put in a list: they exist only on a list's page.
 */
export type SortKey =
  'recent' | 'modified' | 'title-asc' | 'title-desc' | 'added-recent' | 'added-first'

/** The orders a page offers, in the order they are listed, and the one it starts with (left out of its address). */
export interface SortOrders {
  initial: SortKey
  offered: readonly SortKey[]
}

/** The results page and « Mes recettes ». */
export const LIBRARY_SORTS: SortOrders = {
  initial: 'recent',
  offered: ['recent', 'modified', 'title-asc', 'title-desc'],
}

/** The page of a list. */
export const LIST_SORTS: SortOrders = {
  initial: 'added-recent',
  offered: ['added-recent', 'added-first', ...LIBRARY_SORTS.offered],
}

/** The most the API takes for a title search (`@Size(max = 200)`), and so the most the field takes. */
export const MAX_QUERY_LENGTH = 200

/** The most ingredients the API takes in one search (`ingredientIds`, `@Size(max = 20)`). */
export const MAX_INGREDIENT_FILTERS = 20

/** The most tags the API takes in one search (`tagIds`, `@Size(max = 20)`). */
export const MAX_TAG_FILTERS = 20

/**
 * Everything a search is made of. The URL is its home (`/rechercher?q=tarte&categorie=…`): a search
 * can be linked, reloaded, and walked back through. The API takes one category, and any number of
 * tags and of ingredients (up to twenty of each) of which a recipe must have every one.
 */
export interface SearchCriteria {
  /** Matched against the titles. */
  query: string
  /** A category takes the recipes filed beneath it with it. */
  categoryId: string | undefined
  /** The tags a recipe has to carry, all of them, in the order they were chosen. Ids: the names come with the tag list. */
  tagIds: readonly string[]
  /** The ingredients a recipe has to use, all of them, in the order they were chosen. Ids: the names are looked up. */
  ingredientIds: readonly string[]
  /** Matched against the authors' usernames. */
  author: string
  sort: SortKey
}

/** A search for nothing, in the order the page starts with. */
export function emptyCriteria(sorts: SortOrders = LIBRARY_SORTS): SearchCriteria {
  return {
    query: '',
    categoryId: undefined,
    tagIds: [],
    ingredientIds: [],
    author: '',
    sort: sorts.initial,
  }
}

export const EMPTY_CRITERIA: SearchCriteria = emptyCriteria()

const PARAMETERS = {
  query: 'q',
  category: 'categorie',
  tag: 'tag',
  ingredient: 'ingredient',
  author: 'auteur',
  sort: 'tri',
} as const

const SORT_SPELLINGS: readonly { key: SortKey; parameter: string }[] = [
  { key: 'recent', parameter: 'recentes' },
  { key: 'modified', parameter: 'modifiees' },
  { key: 'title-asc', parameter: 'titre-az' },
  { key: 'title-desc', parameter: 'titre-za' },
  { key: 'added-recent', parameter: 'ajoutees-recemment' },
  { key: 'added-first', parameter: 'ajoutees-en-premier' },
]

const PARAMETER_BY_SORT = new Map(SORT_SPELLINGS.map(({ key, parameter }) => [key, parameter]))
const SORT_BY_PARAMETER = new Map(
  SORT_SPELLINGS.map(({ key, parameter }): [string, SortKey] => [parameter, key]),
)

function nonEmpty(value: string | null): string | undefined {
  return value === null || value === '' ? undefined : value
}

/** Each id once, in the order of the address, without the empty ones, and no more than the API takes. */
function idsFrom(params: URLSearchParams, name: string, max: number): string[] {
  const ids = params.getAll(name).filter((id) => id !== '')
  return [...new Set(ids)].slice(0, max)
}

/** The criteria a URL asks for. What it does not say, or says wrongly for this page, is the default. */
export function criteriaFromParams(
  params: URLSearchParams,
  sorts: SortOrders = LIBRARY_SORTS,
): SearchCriteria {
  const asked = SORT_BY_PARAMETER.get(params.get(PARAMETERS.sort) ?? '')
  return {
    query: (params.get(PARAMETERS.query) ?? '').slice(0, MAX_QUERY_LENGTH),
    categoryId: nonEmpty(params.get(PARAMETERS.category)),
    tagIds: idsFrom(params, PARAMETERS.tag, MAX_TAG_FILTERS),
    ingredientIds: idsFrom(params, PARAMETERS.ingredient, MAX_INGREDIENT_FILTERS),
    author: params.get(PARAMETERS.author) ?? '',
    sort: asked !== undefined && sorts.offered.includes(asked) ? asked : sorts.initial,
  }
}

/** The query string of some criteria: only what differs from the default, so a plain search has none. */
export function criteriaToParams(
  criteria: SearchCriteria,
  sorts: SortOrders = LIBRARY_SORTS,
): URLSearchParams {
  const params = new URLSearchParams()
  if (criteria.query !== '') params.set(PARAMETERS.query, criteria.query)
  if (criteria.categoryId !== undefined) params.set(PARAMETERS.category, criteria.categoryId)
  for (const id of criteria.tagIds) params.append(PARAMETERS.tag, id)
  for (const id of criteria.ingredientIds) params.append(PARAMETERS.ingredient, id)
  if (criteria.author !== '') params.set(PARAMETERS.author, criteria.author)
  const sortParameter = PARAMETER_BY_SORT.get(criteria.sort)
  if (criteria.sort !== sorts.initial && sortParameter !== undefined) {
    params.set(PARAMETERS.sort, sortParameter)
  }
  return params
}

/** How many filters are chosen (each tag and each ingredient is one): what the « Filtres » button counts. The title text is not one. */
export function activeFilterCount(criteria: SearchCriteria): number {
  return (
    Number(criteria.categoryId !== undefined) +
    criteria.tagIds.length +
    criteria.ingredientIds.length +
    Number(criteria.author.trim() !== '')
  )
}

/** Whether the search narrows anything down: a text or a filter. The order alone does not. */
export function isNarrowed(criteria: SearchCriteria): boolean {
  return criteria.query.trim() !== '' || activeFilterCount(criteria) > 0
}
