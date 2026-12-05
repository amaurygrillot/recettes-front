import { Link } from 'react-router'
import { paths } from '../../../../app/paths'
import { strings as appStrings } from '../../../../app/strings'
import { useSearchOverlay } from '../../../../app/useSearchOverlay'
import { IconButton } from '../../../../components/IconButton/IconButton'
import { Logo } from '../../../../components/Logo/Logo'
import { PHONE_QUERY, TABLET_QUERY } from '../../../../lib/breakpoints'
import { useMediaQuery } from '../../../../lib/useMediaQuery'

/**
 * The top of the sign-in on a phone (R4): the logo with the name of the application, which the welcome sentence under
 * Mijotine stands in for, and the search. From a tablet the sign-in is a card of its own, without it.
 */
export function LoginHeader() {
  const tabletOrMore = useMediaQuery(TABLET_QUERY)
  const named = useMediaQuery(PHONE_QUERY)
  const openSearch = useSearchOverlay()

  if (tabletOrMore) return null

  return (
    <header className="flex items-center justify-between gap-3 border-b-2 border-paper-300 px-4 py-3">
      <Link
        to={paths.home}
        aria-label={appStrings.navigation.homeLink}
        className="inline-flex rounded-m"
      >
        <Logo variant={named ? 'lockup' : 'mark'} size={44} decorative />
      </Link>
      <IconButton
        label={appStrings.navigation.searchField}
        icon="search"
        variant="round"
        size="medium"
        onClick={() => {
          openSearch()
        }}
      />
    </header>
  )
}
