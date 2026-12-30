import type { Member } from '../../../api/members'
import { AdminCodePill } from '../../../app/admin/AdminCodePill'
import { lastLoginOf } from '../../../app/admin/memberFacts'
import { useMember } from '../../../app/useMember'
import { Avatar } from '../../../components/Avatar/Avatar'
import { CardPill } from '../../../components/CardPill/CardPill'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { formatShortDate } from '../../../lib/formatShortDate'
import { strings } from '../strings'

/** « Odile Martin · odile@exemple.fr », « c’est toi · … »; both names are optional. */
function aboutOf({ firstname, lastname, email }: Member, own: boolean): string {
  const fullName = [firstname, lastname].filter(Boolean).join(' ')
  return [own ? strings.you : fullName, email].filter(Boolean).join(' · ')
}

export function MemberIdentity({ member }: { member: Member }) {
  const own = useMember()?.userId === member.id
  const approvedOn = formatShortDate(member.approvedAt)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col items-center gap-2 text-center">
        <Avatar name={member.username} size={96} decorative />
        <h1 className="pt-1 font-title text-auth-state-title wrap-anywhere">{member.username}</h1>
        <p className="text-detail wrap-anywhere text-ink-700">{aboutOf(member, own)}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <CardPill tone="category">
            {member.admin ? strings.roles.admin : strings.roles.member}
          </CardPill>
          {member.suspended && <StatusPill tone="blocked">{strings.suspended}</StatusPill>}
          {member.protectedAccount && <StatusPill tone="locked">{strings.protected}</StatusPill>}
          {member.admin && !member.protectedAccount && (
            <AdminCodePill active={member.twoFactorActive} />
          )}
        </div>
        {approvedOn !== undefined && (
          <p className="text-detail text-ink-700">{strings.approved(approvedOn)}</p>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <Figure label={strings.recipes} value={String(member.recipeCount)} />
        <Figure label={strings.lists} value={String(member.listCount)} />
        <Figure
          label={strings.lastLogin}
          value={lastLoginOf(member) ?? strings.neverSeen}
          wholeRow
        />
      </dl>
    </div>
  )
}

interface FigureProps {
  label: string
  value: string
  /** Words rather than a number: smaller, over the two columns. */
  wholeRow?: boolean
}

function Figure({ label, value, wholeRow = false }: FigureProps) {
  return (
    <div
      className={`flex flex-col rounded-l border-2 border-ink-900 bg-paper-50 px-4 py-3 ${wholeRow ? 'col-span-2' : ''}`}
    >
      <dt className="text-detail text-ink-700">{label}</dt>
      <dd className={`font-title ${wholeRow ? 'text-title-3' : 'text-title-1'}`}>{value}</dd>
    </div>
  )
}
