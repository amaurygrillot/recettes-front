import { useLocation } from 'react-router'
import { useList } from '../api/lists'
import { SearchLauncher } from '../components/SearchLauncher/SearchLauncher'
import { isSearchPage, listIdOf } from './paths'
import { searchFieldWords } from './searchFieldWords'
import { strings } from './strings'
import { useSearchCriteria } from './useSearchCriteria'
import { useSearchOverlay } from './useSearchOverlay'

interface FieldProps {
  /** The list searched; without it the field searches the library. */
  listName?: string | undefined
  /** Whether the page's address holds a search, whose word the field then shows. */
  holdsSearch: boolean
}

function Field({ listName, holdsSearch }: FieldProps) {
  const openSearch = useSearchOverlay()
  const { criteria, update } = useSearchCriteria()
  const words = searchFieldWords(listName)

  return (
    <SearchLauncher
      label={words.label}
      placeholder={words.placeholder}
      value={holdsSearch ? criteria.query : ''}
      onOpen={(firstKey) => {
        openSearch(firstKey === undefined ? {} : { typed: firstKey })
      }}
      clear={{
        label: strings.navigation.clearSearch,
        onClear: () => {
          update({ query: '' })
        },
      }}
    />
  )
}

/** The field of a list's page: it searches that list, and says so once the list's name is known. */
function ListField({ listId }: { listId: string }) {
  const list = useList(listId)
  return <Field listName={list.data?.name} holdsSearch />
}

/**
 * The field that opens the search, wherever the page has one (the home page, the top bar, the tablet's header, a
 * page of results). On a page that holds a search (the results, « Mes recettes », a list) it shows the word searched
 * and a cross that clears it in place; elsewhere it is empty.
 */
export function SearchEntryField() {
  const { pathname } = useLocation()
  const listId = listIdOf(pathname)
  if (listId !== undefined) return <ListField listId={listId} />
  return <Field holdsSearch={isSearchPage(pathname)} />
}
