import { Link } from 'react-router'
import { paths } from './paths'
import { strings } from './strings'

const { legal } = strings

const LINK =
  'inline-flex min-h-14 items-center rounded-m px-3 text-detail font-bold text-ink-900 underline decoration-2 underline-offset-4'

/**
 * The foot of every page that has the navigation: the two legal pages, in one discreet line. The
 * canvas draws no footer; this is the smallest one that keeps them in reach (docs/legal-pages.md).
 */
export function LegalFooter() {
  return (
    <footer aria-label={legal.footerLabel} className="flex justify-center gap-2 py-4">
      <Link to={paths.privacy} className={LINK}>
        {legal.privacy}
      </Link>
      <Link to={paths.legalNotice} className={LINK}>
        {legal.legalNotice}
      </Link>
    </footer>
  )
}
