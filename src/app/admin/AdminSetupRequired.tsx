import { AuthFrame } from '../../components/AuthFrame/AuthFrame'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { paths } from '../paths'
import { strings } from './strings'

const { setup, reopening } = strings

/** An administrator still logged in without a second factor when the server started to ask for one. */
export function AdminSetupRequired() {
  return (
    <AuthFrame layout="form">
      <h1 className="font-title text-page-title">{setup.title}</h1>
      <p className="text-body text-ink-900">{setup.text}</p>
      <LinkButton to={paths.account} fullWidth>
        {setup.action}
      </LinkButton>
      <LinkButton to={paths.home} variant="quiet" size="medium" fullWidth>
        {reopening.leave}
      </LinkButton>
    </AuthFrame>
  )
}
