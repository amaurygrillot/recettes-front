/**
 * A visitor who asks to file a recipe carries that wish in the address to come back to: the page names
 * the recipe, the login says why one is there, and back on the page the sheet opens by itself.
 */
const PARAMETER = 'ranger'
// Only used to read a path with the URL parser; no request is ever made to it.
const PLACEHOLDER_ORIGIN = 'http://app.invalid'

const pathOf = (url: URL) => `${url.pathname}${url.search}${url.hash}`

/** The page's address, naming the recipe to file. */
export function withIntent(path: string, recipeId: string): string {
  const url = new URL(path, PLACEHOLDER_ORIGIN)
  url.searchParams.set(PARAMETER, recipeId)
  return pathOf(url)
}

/** The recipe an address asks to file, if any, and the address without that wish. */
export function intentOf(path: string): { recipeId: string | undefined; path: string } {
  const url = new URL(path, PLACEHOLDER_ORIGIN)
  // Only what can be an id: a hand-written address must not open a sheet on nothing.
  const raw = url.searchParams.get(PARAMETER)
  const recipeId = raw !== null && /^[\w-]+$/.test(raw) ? raw : undefined
  url.searchParams.delete(PARAMETER)
  return { recipeId, path: recipeId === undefined ? path : pathOf(url) }
}
