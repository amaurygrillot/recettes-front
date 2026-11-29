import { useState, type ReactNode } from 'react'
import { NavigationType, useLocation, useNavigate, useNavigationType } from 'react-router'
import { useList } from '../api/lists'
import { logger } from '../lib/logger'
import { isSearchPage, listIdOf, listSearchPath, paths, resultsPath } from './paths'
import { SearchOverlay, type OverlayScope } from './recipeSearch/SearchOverlay/SearchOverlay'
import { EMPTY_CRITERIA, type SearchCriteria } from './searchCriteria'
import {
  SearchOverlayContext,
  type OpenSearch,
  type SearchOverlayRequest,
} from './useSearchOverlay'
import { useSearchCriteria } from './useSearchCriteria'

interface AskedSearch extends SearchOverlayRequest {
  locationKey: string
  pathname: string
  opener: HTMLElement | null
}

/**
 * Owns the search overlay and opens it on request. It is opened from a list's page on that list, from « Mes
 * recettes » for the member's own recipes, from a results page on that page's search, and from anywhere else (and
 * from the « Rechercher » tab on a list) on an empty one. Validating leads to the results: a new history entry from
 * another page; a replacement of the entry of a results page or of a list's page, which stays where it is (so
 * « back » goes to the page the search was opened from, not through every search).
 */
export function SearchOverlayProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname, key: locationKey } = useLocation()
  const navigationType = useNavigationType()
  const { criteria: addressed } = useSearchCriteria()
  // The page it was asked for on: the overlay belongs to it, and goes when the history moves to another.
  const [request, setRequest] = useState<AskedSearch | undefined>()

  if (request !== undefined && request.locationKey !== locationKey) {
    // The entry was replaced in place, still on the same page (the page tidying its own address, as when a tag
    // that no longer exists is taken out): nothing moved, so the overlay and its draft stay. Any other change of
    // entry ends the request for good (going forward again must not bring it back).
    const tidied = navigationType === NavigationType.Replace && request.pathname === pathname
    setRequest(tidied ? { ...request, locationKey } : undefined)
  }

  const listId = request?.library === true ? undefined : listIdOf(pathname)
  const list = useList(listId)
  const mine = pathname === paths.myRecipes
  const onSearchPage = isSearchPage(pathname)
  let scope: OverlayScope = mine ? { kind: 'mine' } : { kind: 'all' }
  if (listId !== undefined) scope = { kind: 'list', name: list.data?.name }
  // In « Mes recettes » a name in the address is ignored, as it is for the API.
  let initial: SearchCriteria = EMPTY_CRITERIA
  if (listId !== undefined) initial = addressed
  else if (onSearchPage) initial = { ...addressed, author: mine ? '' : addressed.author }

  const open: OpenSearch = (asked = {}) => {
    logger.debug('Opening the search', { focus: asked.focus ?? 'text' })
    const { activeElement } = document
    const opener =
      activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : null
    setRequest({ ...asked, locationKey, pathname, opener })
  }

  function search(criteria: SearchCriteria): void {
    if (listId === undefined) {
      void navigate(resultsPath(criteria, { mine }), { replace: onSearchPage })
    } else {
      void navigate(listSearchPath(listId, criteria), { replace: true })
    }
    setRequest(undefined)
  }

  return (
    <SearchOverlayContext value={open}>
      {children}
      {request?.locationKey === locationKey && (
        <SearchOverlay
          initial={initial}
          typed={request.typed ?? ''}
          focus={request.focus ?? 'text'}
          scope={scope}
          opener={request.opener}
          onSearch={search}
          onClose={() => {
            setRequest(undefined)
          }}
        />
      )}
    </SearchOverlayContext>
  )
}
