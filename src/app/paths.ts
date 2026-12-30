import { generatePath, matchPath } from 'react-router'
import {
  criteriaToParams,
  EMPTY_CRITERIA,
  LIBRARY_SORTS,
  LIST_SORTS,
  type SearchCriteria,
  type SortOrders,
} from './searchCriteria'

/** The URL patterns of the routes that take a parameter. The reset path below is fixed by the back end. */
export const ROUTE_PATTERNS = {
  recipe: '/recettes/:id',
  cooking: '/recettes/:id/pas-a-pas',
  editRecipe: '/recettes/:id/modifier',
  list: '/mes-listes/:id',
} as const

/** Every URL of the app, built in one place so that a link cannot drift from its route. */
export const paths = {
  home: '/',
  search: '/rechercher',
  myRecipes: '/mes-recettes',
  myLists: '/mes-listes',
  newRecipe: '/recettes/nouvelle',
  recipe: (id: string) => generatePath(ROUTE_PATTERNS.recipe, { id }),
  cooking: (id: string) => generatePath(ROUTE_PATTERNS.cooking, { id }),
  editRecipe: (id: string) => generatePath(ROUTE_PATTERNS.editRecipe, { id }),
  list: (id: string) => generatePath(ROUTE_PATTERNS.list, { id }),
  login: '/connexion',
  register: '/inscription',
  forgotPassword: '/mot-de-passe-oublie',
  // The password-reset e-mail links here: `app.password-reset.frontend-reset-url` on the back end.
  // Change both together or not at all.
  resetPassword: '/reset-password',
  account: '/compte',
  twoFactor: '/compte/double-authentification',
  twoFactorSetup: '/compte/double-authentification/mise-en-place',
  // For whoever is not an administrator, these are addresses the app does not know.
  admin: '/admin',
  adminVisits: '/admin/visites',
  adminRecipeVisitsPattern: '/admin/visites/:id',
  adminRecipeVisits: (id: string) => `/admin/visites/${id}`,
  adminRegistrations: '/admin/comptes',
  adminMembers: '/admin/membres',
  adminMemberPattern: '/admin/membres/:id',
  adminMember: (id: string) => `/admin/membres/${id}`,
  adminNaming: '/admin/membres/nommer',
  adminRecipes: '/admin/recettes',
  adminRecipePattern: '/admin/recettes/:id',
  adminRecipe: (id: string) => `/admin/recettes/${id}`,
  adminCategories: '/admin/categories',
  adminTags: '/admin/categories/tags',
  adminUnits: '/admin/categories/unites',
  adminActions: '/admin/actions',
  adminMore: '/admin/plus',
  privacy: '/confidentialite',
  legalNotice: '/mentions-legales',
} as const

/** The recipes to moderate whose title or author says this. */
export function adminRecipeSearchPath(titleOrAuthor: string): string {
  return `${paths.adminRecipes}?${new URLSearchParams({ recherche: titleOrAuthor }).toString()}`
}

/** The results of a category: what a category tile of the home page leads to. */
export function categoryResultsPath(categoryId: string): string {
  return resultsPath({ ...EMPTY_CRITERIA, categoryId }, { mine: false })
}

/**
 * The results of a validated search: the plain results page, or « Mes recettes » (where the author is the member).
 * It carries what was asked, so it is never the whole library.
 */
export function resultsPath(criteria: SearchCriteria, { mine }: { mine: boolean }): string {
  const queryString = criteriaToParams(criteria).toString()
  const base = mine ? paths.myRecipes : paths.search
  return queryString === '' ? base : `${base}?${queryString}`
}

/** A search inside a list: the page of the list, with what was asked in its address. */
export function listSearchPath(listId: string, criteria: SearchCriteria): string {
  const queryString = criteriaToParams(criteria, LIST_SORTS).toString()
  const base = paths.list(listId)
  return queryString === '' ? base : `${base}?${queryString}`
}

/** The list whose page this is, if it is one. */
export function listIdOf(pathname: string): string | undefined {
  return matchPath(ROUTE_PATTERNS.list, pathname)?.params.id
}

/** The orders the page at this path offers its search. */
export function sortsAt(pathname: string): SortOrders {
  return listIdOf(pathname) === undefined ? LIBRARY_SORTS : LIST_SORTS
}

/** Whether a page is one of the two that search: the plain search and « Mes recettes ». */
export function isSearchPage(pathname: string): boolean {
  return pathname === paths.search || pathname === paths.myRecipes
}

const RETURN_PARAMETER = 'retour'
// Only used to read a path with the URL parser; no request is ever made to it.
const PLACEHOLDER_ORIGIN = 'http://app.invalid'

/** The login screen, remembering where to come back to once the visitor is a member. */
export function loginPath(returnTo?: string): string {
  if (returnTo === undefined) return paths.login
  return `${paths.login}?${new URLSearchParams({ [RETURN_PARAMETER]: returnTo }).toString()}`
}

/**
 * The page to go back to after logging in, read from the login URL's query. Only a path inside the
 * app is accepted: anything else (another site, `//host`, the login screen itself) is the home page,
 * so a crafted link cannot turn the login into an open redirect.
 */
export function returnPathFrom(search: URLSearchParams): string {
  const raw = search.get(RETURN_PARAMETER)
  if (!raw?.startsWith('/')) return paths.home

  const url = new URL(raw, PLACEHOLDER_ORIGIN)
  // The router ignores case and a trailing slash, so the login screen has to be recognised the same way.
  const isLogin = url.pathname.replace(/\/+$/, '').toLowerCase() === paths.login
  if (url.origin !== PLACEHOLDER_ORIGIN || isLogin) return paths.home
  const target = `${url.pathname}${url.search}${url.hash}`
  // Dot segments can leave `//host` behind, which a browser reads as another site.
  return target.startsWith('//') ? paths.home : target
}
