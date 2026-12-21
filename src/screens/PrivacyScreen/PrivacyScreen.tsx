import { paths } from '../../app/paths'
import { LegalPage } from '../../components/LegalPage/LegalPage'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { strings } from './strings'

/** `/confidentialite`: what the site keeps of its visitors and members, why and for how long. */
export function PrivacyScreen() {
  return (
    <LegalPage
      title={strings.title}
      updated={strings.updated}
      intro={strings.intro}
      sections={strings.sections}
    >
      <LinkButton to={paths.account} variant="secondary" icon="user" fullWidth>
        {strings.toAccount}
      </LinkButton>
      <LinkButton to={paths.legalNotice} variant="quiet" size="medium" fullWidth>
        {strings.toLegalNotice}
      </LinkButton>
    </LegalPage>
  )
}
