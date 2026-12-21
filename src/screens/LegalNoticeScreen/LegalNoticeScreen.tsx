import { paths } from '../../app/paths'
import { LegalPage } from '../../components/LegalPage/LegalPage'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { strings } from './strings'

/** `/mentions-legales`: who publishes the site and who hosts it (LCEN). */
export function LegalNoticeScreen() {
  return (
    <LegalPage
      title={strings.title}
      updated={strings.updated}
      intro={strings.intro}
      sections={strings.sections}
    >
      <LinkButton to={paths.privacy} variant="secondary" fullWidth>
        {strings.toPrivacy}
      </LinkButton>
    </LegalPage>
  )
}
