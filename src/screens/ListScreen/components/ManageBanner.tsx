import { InfoNote } from '../../../components/InfoNote/InfoNote'
import { strings } from '../strings'

/** What to do while a list is managed. */
export function ManageBanner() {
  return <InfoNote>{strings.manage.banner}</InfoNote>
}
