import { useParams } from 'react-router'
import { useAccount, type Member } from '../../api/members'
import { BackLink } from '../../app/admin/BackLink'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { paths } from '../../app/paths'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { MemberActions } from './components/MemberActions'
import { MemberIdentity } from './components/MemberIdentity'
import { MemberRecipes } from './components/MemberRecipes'
import { strings } from './strings'

/** `/admin/membres/:id`: who they are, what they share, and what can be done (boards 97 and 98). */
export function AdminMemberScreen() {
  const { id = '' } = useParams()
  return (
    <main className="flex min-w-0 flex-col gap-3 pt-2 desktop:pt-0">
      <BackLink to={paths.adminMembers}>{strings.back}</BackLink>
      {/* Another member is another page: nothing half-typed or half-asked follows. */}
      <Account key={id} id={id} />
    </main>
  )
}

function Account({ id }: { id: string }) {
  const { data: member, error, refetch } = useAccount(id)
  if (error?.failure.kind === 'not-found') return <Gone />
  if (member !== undefined) return <AccountPage member={member} />
  if (error) return <LoadFailure message={strings.failure} onRetry={() => void refetch()} />
  return (
    <LoadingRegion label={strings.loading}>
      <div className="flex flex-col gap-3.5">
        <Skeleton className="mx-auto h-24 w-24 rounded-pill" />
        <Skeleton className="h-24 rounded-l" />
        <Skeleton className="h-57 rounded-l" />
      </div>
    </LoadingRegion>
  )
}

function Gone() {
  return (
    <EmptyState
      bare
      headingLevel={1}
      illustration={<Mascot mood="lost" size="xl" />}
      title={strings.gone.title}
      description={strings.gone.description}
    >
      <LinkButton to={paths.adminMembers} variant="secondary" size="medium">
        {strings.gone.action}
      </LinkButton>
    </EmptyState>
  )
}

function AccountPage({ member }: { member: Member }) {
  return (
    <div className="flex flex-col gap-4 wide:grid wide:grid-cols-[18.5rem_minmax(0,1fr)] wide:items-start wide:gap-8">
      <MemberIdentity member={member} />
      <div className="flex min-w-0 flex-col gap-4">
        <MemberRecipes member={member} />
        <MemberActions member={member} />
      </div>
    </div>
  )
}
