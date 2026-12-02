import { strings } from './strings'

/**
 * What a search field is called and shows while empty: it searches the library, or, with a name, that
 * list, and says so wherever it is (the page's field, the bar's, the header's, the overlay's own).
 */
export function searchFieldWords(listName: string | undefined): {
  label: string
  placeholder: string
} {
  const { navigation } = strings
  if (listName === undefined) {
    return { label: navigation.searchField, placeholder: navigation.searchField }
  }
  return {
    label: navigation.searchList(listName),
    placeholder: navigation.searchListPlaceholder(listName),
  }
}
