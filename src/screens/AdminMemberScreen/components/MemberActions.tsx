import { useLocation } from 'react-router'
import type { Member } from '../../../api/members'
import { AdminCard } from '../../../app/admin/AdminCard'
import { useCodeMandatory } from '../../../app/admin/memberFacts'
import { isNaming } from '../../../app/admin/naming'
import { useMember } from '../../../app/useMember'
import { Button, type ButtonVariant } from '../../../components/Button/Button'
import { DashedNote } from '../../../components/DashedNote/DashedNote'
import type { IconName } from '../../../components/Icon/iconShapes'
import { InfoNote } from '../../../components/InfoNote/InfoNote'
import { actions, strings } from '../strings'
import { useMemberActions, type MemberActionsState } from '../useMemberActions'
import { MemberQuestions } from './MemberQuestions'

/** What can be done to this account, or the sentence that says why nothing can. The dangerous one comes last. */
export function MemberActions({ member }: { member: Member }) {
  const state: unknown = useLocation().state
  const own = useMember()?.userId === member.id
  const canBeNamed = !own && !member.admin && !member.suspended && !member.protectedAccount
  const page = useMemberActions(member, canBeNamed && isNaming(state) ? 'name' : undefined)

  if (own) {
    return (
      <>
        <DashedNote icon="info">{strings.notes.ownRights}</DashedNote>
        <DashedNote icon="info">{strings.notes.ownAccount}</DashedNote>
      </>
    )
  }
  if (member.protectedAccount) {
    return <DashedNote icon="lock">{strings.notes.protected}</DashedNote>
  }

  return (
    <>
      <div role="status" className="empty:hidden">
        {page.justNamed && <InfoNote tone="success">{actions.name.done(member.username)}</InfoNote>}
      </div>
      {member.suspended ? (
        <ActionButton page={page} action="reinstate" variant="primary" direct />
      ) : (
        <>
          {member.admin && <RightsCard member={member} page={page} />}
          <ActionsCard member={member} page={page} />
        </>
      )}
      <MemberQuestions member={member} page={page} />
    </>
  )
}

interface CardProps {
  member: Member
  page: MemberActionsState
}

function RightsCard({ member: { twoFactorActive }, page }: CardProps) {
  const mandatory = useCodeMandatory()
  const { active, nextLogin, afterCode } = strings.rights

  function text(): string {
    if (mandatory && !twoFactorActive) return afterCode
    return page.justNamed ? nextLogin : active
  }

  return (
    <AdminCard title={strings.rights.title}>
      <p className="text-body">{text()}</p>
      <ActionButton page={page} action="remove-rights" variant="danger-outline" />
    </AdminCard>
  )
}

function ActionsCard({ member, page }: CardProps) {
  return (
    <AdminCard title={strings.actions}>
      {!member.admin && <ActionButton page={page} action="name" icon="user" />}
      {member.twoFactorActive && (
        <>
          <ActionButton page={page} action="reset-code" icon="refresh" />
          <p className="text-detail text-ink-700">{strings.resetHint}</p>
        </>
      )}
      <ActionButton page={page} action="logout" icon="log-out" direct />
      <ActionButton page={page} action="suspend" icon="lock" />
      <hr className="my-1 border-t-2 border-dashed border-ink-500" />
      <ActionButton page={page} action="delete" icon="trash" variant="danger-outline" />
      <p className="text-detail text-ink-700">{strings.deleteHint(member.recipeCount)}</p>
    </AdminCard>
  )
}

interface ActionButtonProps {
  page: MemberActionsState
  action: keyof typeof actions
  icon?: IconName
  variant?: ButtonVariant
  /** Sent at once: nothing is lost and it can be done over. */
  direct?: boolean
}

function ActionButton({
  page,
  action,
  icon,
  variant = 'secondary',
  direct = false,
}: ActionButtonProps) {
  const busy = direct && page.pending === action
  return (
    <Button
      variant={variant}
      size="medium"
      fullWidth
      busy={busy}
      {...(icon !== undefined && !busy && { icon })}
      onClick={() => {
        if (direct) page.run(action)
        else page.ask(action)
      }}
    >
      {busy ? strings.pending : actions[action].button}
    </Button>
  )
}
