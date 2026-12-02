import { useLocation } from 'react-router'
import { SearchLauncher } from '../components/SearchLauncher/SearchLauncher'
import { isSearchPage, listIdOf } from './paths'
import { searchFieldWords } from './searchFieldWords'
import { strings } from './strings'
import { useSearchCriteria } from './useSearchCriteria'
import { useSearchedList } from './useSearchedList'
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

/** The field of a list's page: it searches that list once it is known to be there with recipes in it. */
function ListField({ pathname }: { pathname: string }) {
  const list = useSearchedList(pathname)
  return <Field listName={list?.name} holdsSearch={list !== undefined} />
}

/**
 * The field that opens the search, wherever the page has one (the home page, the top bar, the tablet's header, a
 * page of results). On a page that holds a search (the results, « Mes recettes », a list) it shows the word searched
 * and a cross that clears it in place; elsewhere it is empty.
 */
export function SearchEntryField() {
  const { pathname } = useLocation()
  if (listIdOf(pathname) !== undefined) return <ListField pathname={pathname} />
  return <Field holdsSearch={isSearchPage(pathname)} />
}
